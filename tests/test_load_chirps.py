# SPDX-FileCopyrightText: Copyright © 2026 Tri Rianto Utomo
# SPDX-License-Identifier: Apache-2.0

"""Test CHIRPS retries with simulated listing and raster reads."""

from __future__ import annotations

from email.message import Message
from io import BytesIO
from unittest.mock import MagicMock, Mock
from urllib.error import HTTPError, URLError

import polars as pl
import pytest
from rasterio.errors import RasterioIOError

from tikungcrops.pipeline import load_chirps

POINTS = pl.DataFrame({"unit": ["Alpha"], "lon": [112.3], "lat": [-7.1]})
ROW = [{"unit": "Alpha", "year": 2020, "month": 1, "precip_mm": 300.0, "fetched_on": "2026-10-28"}]


@pytest.fixture
def no_wait(monkeypatch):
    waits: list[float] = []
    monkeypatch.setattr(load_chirps.time, "sleep", waits.append)
    return waits


def flaky(fails: int):
    calls = {"n": 0}

    def fetch(year, month, points, names):
        calls["n"] += 1
        if calls["n"] <= fails:
            raise RasterioIOError("Read failed")
        return ROW

    return fetch, calls


def test_a_failed_read_is_retried(monkeypatch, no_wait):
    fetch, calls = flaky(2)
    monkeypatch.setattr(load_chirps, "fetch_month", fetch)
    assert load_chirps.fetch_month_retrying(2020, 1, POINTS, ["Alpha"]) == ROW
    assert calls["n"] == 3
    assert no_wait == [5, 15]


def test_gives_up_after_the_last_wait(monkeypatch, no_wait):
    fetch, calls = flaky(99)
    monkeypatch.setattr(load_chirps, "fetch_month", fetch)
    with pytest.raises(RasterioIOError):
        load_chirps.fetch_month_retrying(2020, 1, POINTS, ["Alpha"])
    assert calls["n"] == len(load_chirps.RETRY_WAIT_S) + 1


def test_list_months_recovers(
    monkeypatch: pytest.MonkeyPatch,
    no_wait: list[float],
) -> None:
    res = MagicMock()
    res.__enter__.return_value.read.side_effect = TimeoutError("read timed out")
    url = f"{load_chirps.BASE_URL}/"
    mock = Mock(
        side_effect=[
            URLError(TimeoutError("connection timed out")),
            HTTPError(url, 429, "Too Many Requests", Message(), BytesIO()),
            res,
            BytesIO(b"chirps-v3.0.2020.02.cog chirps-v3.0.2020.01.cog"),
        ],
    )
    monkeypatch.setattr(load_chirps.urllib.request, "urlopen", mock)

    assert load_chirps.list_months() == [(2020, 1), (2020, 2)]
    assert mock.call_count == 4
    assert no_wait == [5, 15, 45]


def test_list_months_exhausts_retries(
    monkeypatch: pytest.MonkeyPatch,
    no_wait: list[float],
) -> None:
    url = f"{load_chirps.BASE_URL}/"
    errs = [HTTPError(url, 503, "Service Unavailable", Message(), BytesIO()) for _ in range(4)]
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
