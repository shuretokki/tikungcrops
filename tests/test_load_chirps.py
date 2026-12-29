# SPDX-FileCopyrightText: Copyright © 2026 Tri Rianto Utomo
# SPDX-License-Identifier: Apache-2.0

"""Test CHIRPS retries with simulated listing and raster reads."""

from __future__ import annotations

from email.message import Message
from io import BytesIO
from types import SimpleNamespace
from typing import TYPE_CHECKING
from unittest.mock import MagicMock, Mock, call
from urllib.error import HTTPError, URLError

import numpy as np
import polars as pl
import pytest
from rasterio import Affine
from rasterio.env import Env, getenv
from rasterio.errors import RasterioIOError

from tikungcrops.pipeline import load_chirps

if TYPE_CHECKING:
    from pathlib import Path

POINTS = pl.DataFrame(
    {"unit": ["Alpha"], "lon": [112.3], "lat": [-7.1]}
)
ROW = [
    {
        "unit": "Alpha",
        "year": 2020,
        "month": 1,
        "precip_mm": 300.0,
        "fetched_on": "2026-10-28",
    }
]


@pytest.fixture
def no_wait(monkeypatch):
    waits: list[float] = []
    monkeypatch.setattr(load_chirps.time, "sleep", waits.append)
    return waits


def flaky(fails: int):
    calls = {"n": 0}

    def fetch(_year, _month, _points, _names):
        calls["n"] += 1
        if calls["n"] <= fails:
            raise RasterioIOError("Read failed")
        return ROW

    return fetch, calls


def test_a_failed_read_is_retried(monkeypatch, no_wait):
    fetch, calls = flaky(2)
    monkeypatch.setattr(load_chirps, "fetch_month", fetch)
    assert (
        load_chirps.fetch_month_retrying(2020, 1, POINTS, ["Alpha"])
        == ROW
    )
    assert calls["n"] == 3
    assert no_wait == [5, 15]


def test_gives_up_after_the_last_wait(monkeypatch, no_wait):
    fetch, calls = flaky(99)
    monkeypatch.setattr(load_chirps, "fetch_month", fetch)
    with pytest.raises(RasterioIOError):
        load_chirps.fetch_month_retrying(2020, 1, POINTS, ["Alpha"])
    assert calls["n"] == len(load_chirps.RETRY_WAIT_S) + 1
    assert no_wait == list(load_chirps.RETRY_WAIT_S)


def test_list_months_recovers(
    monkeypatch: pytest.MonkeyPatch,
    no_wait: list[float],
) -> None:
    res = MagicMock()
    res.__enter__.return_value.read.side_effect = TimeoutError(
        "read timed out"
    )
    url = f"{load_chirps.BASE_URL}/"
    mock = Mock(
        side_effect=[
            URLError(TimeoutError("connection timed out")),
            HTTPError(
                url, 429, "Too Many Requests", Message(), BytesIO()
            ),
            res,
            BytesIO(b"chirps-v3.0.2020.02.cog chirps-v3.0.2020.01.cog"),
        ],
    )
    monkeypatch.setattr(load_chirps.urllib.request, "urlopen", mock)

    assert load_chirps.list_months() == [(2020, 1), (2020, 2)]
    assert mock.call_args_list == [call(url, timeout=30)] * 4
    assert no_wait == [5, 15, 45]


def test_list_months_exhausts_retries(
    monkeypatch: pytest.MonkeyPatch,
    no_wait: list[float],
) -> None:
    url = f"{load_chirps.BASE_URL}/"
    errs = [
        HTTPError(url, 503, "Service Unavailable", Message(), BytesIO())
        for _ in range(4)
    ]
    mock = Mock(side_effect=errs)
    monkeypatch.setattr(load_chirps.urllib.request, "urlopen", mock)

    with pytest.raises(HTTPError) as exc:
        load_chirps.list_months()

    assert exc.value is errs[-1]
    assert mock.call_count == 4
    assert no_wait == [5, 15, 45]


def test_list_months_raises_on_not_found(
    monkeypatch: pytest.MonkeyPatch,
    no_wait: list[float],
) -> None:
    url = f"{load_chirps.BASE_URL}/"
    err = HTTPError(url, 404, "Not Found", Message(), BytesIO())
    mock = Mock(side_effect=err)
    monkeypatch.setattr(load_chirps.urllib.request, "urlopen", mock)

    with pytest.raises(HTTPError) as exc:
        load_chirps.list_months()

    assert exc.value is err
    assert mock.call_count == 1
    assert no_wait == []


def test_fetch_month_applies_scoped_http_timeouts(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    shared = load_chirps.GDAL_ENV.copy()
    expected = shared | {
        "GDAL_HTTP_CONNECTTIMEOUT": "10",
        "GDAL_HTTP_TIMEOUT": "30",
    }
    seen: list[dict[str, object]] = []
    src = MagicMock()
    src.__enter__.return_value = src
    src.transform = Affine(0.5, 0, 112, 0, -0.5, -7)
    src.window_transform.return_value = Affine(
        0.5, 0, 111.5, 0, -0.5, -6.5
    )

    def capture_options() -> None:
        opts = getenv()
        seen.append({key: opts.get(key) for key in expected})

    def open_raster(_url: str) -> MagicMock:
        capture_options()
        return src

    def read_band(*_args: object, **_kw: object) -> np.ndarray:
        capture_options()
        return np.full((2, 2), 300.0)

    src.read.side_effect = read_band
    monkeypatch.setattr(load_chirps.rasterio, "open", open_raster)

    with Env(GDAL_HTTP_CONNECTTIMEOUT="1", GDAL_HTTP_TIMEOUT="2"):
        rows = load_chirps.fetch_month(2020, 1, POINTS, ["Alpha"])
        opts = getenv()
        assert opts["GDAL_HTTP_CONNECTTIMEOUT"] == "1"
        assert opts["GDAL_HTTP_TIMEOUT"] == "2"

    assert seen == [expected, expected]
    assert shared == load_chirps.GDAL_ENV
    assert rows[0]["precip_mm"] == 300.0


@pytest.mark.parametrize("stage", ["listing", "raster"])
def test_pipeline_preserves_rainfall_files_after_failed_retries(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
    no_wait: list[float],
    stage: str,
) -> None:
    aoi = SimpleNamespace(
        slug="test",
        bounds=lambda: (112, -8, 113, -7),
        units=[("Alpha", None)],
    )
    monkeypatch.setattr(load_chirps, "resolve", Mock(return_value=aoi))
    load_chirps.save(
        POINTS,
        tmp_path / "bronze" / "sentinel" / aoi.slug / "cells.parquet",
    )
    bronze = pl.DataFrame(ROW, schema=load_chirps.BRONZE_SCHEMA)
    monthly, annual = load_chirps.to_silver(bronze)
    silver = tmp_path / "silver" / "chirps"
    files = {
        tmp_path / "bronze" / "chirps" / "test_monthly.parquet": bronze,
        silver / "test_monthly.parquet": monthly,
        silver / "test_annual.parquet": annual,
    }
    for path, df in files.items():
        load_chirps.save(df, path)
    saved = {path: path.read_bytes() for path in files}
    save = Mock(wraps=load_chirps.save)
    monkeypatch.setattr(load_chirps, "save", save)

    listing = Mock(return_value=BytesIO(b"chirps-v3.0.2020.01.cog"))
    fetch = Mock()
    if stage == "listing":
        err = TimeoutError("listing timed out")
        listing.side_effect = err
        counts = (4, 0)
    else:
        err = RasterioIOError("raster timed out")
        fetch.side_effect = err
        counts = (1, 4)
    monkeypatch.setattr(load_chirps.urllib.request, "urlopen", listing)
    monkeypatch.setattr(load_chirps, "fetch_month", fetch)

    with pytest.raises(type(err)) as exc:
        load_chirps.run_chirps_pipeline(data_dir=tmp_path)

    assert exc.value is err
    assert no_wait == [5, 15, 45]
    assert (listing.call_count, fetch.call_count) == counts
    save.assert_not_called()
    assert {path: path.read_bytes() for path in files} == saved
