# SPDX-FileCopyrightText: Copyright © 2026 Tri Rianto Utomo
# SPDX-License-Identifier: Apache-2.0

"""Test retries on short reads and nodata on failure.

Remote reads: a short read is retried, a scene that keeps failing
becomes nodata.
"""

from __future__ import annotations

import io
import json
from unittest.mock import Mock

import numpy as np
import pytest
from affine import Affine
from rasterio.errors import RasterioIOError

from tikungcrops.pipeline import load_sentinel as ls

GRID = ls.Grid(
    transform=Affine(10, 0, 0, 0, -10, 40),
    shape=(4, 4),
    crs="EPSG:32749",
    cells_wide=1,
)
CATALOG_URL = "https://example.com/search"


@pytest.fixture(autouse=True)
def no_pause(monkeypatch):
    monkeypatch.setattr(ls.time, "sleep", lambda _: None)


def test_short_read_is_retried(monkeypatch):
    calls = {"n": 0}

    def flaky_open(_href):
        calls["n"] += 1
        raise RasterioIOError("TIFFFillTile: got 0 bytes")

    monkeypatch.setattr(ls.rasterio, "open", flaky_open)
    out = ls.read_to_grid("https://example.com/SCL.tif?token", GRID)
    assert calls["n"] == ls.READ_RETRIES + 1
    assert out.shape == GRID.shape
    assert np.isnan(out).all()


def test_read_succeeds_after_one_failure(monkeypatch):
    calls = {"n": 0}
    real_open = ls.rasterio.open

    def once_flaky(href):
        calls["n"] += 1
        if calls["n"] == 1:
            raise RasterioIOError("timeout")
        return real_open(href)

    monkeypatch.setattr(ls.rasterio, "open", once_flaky)
    monkeypatch.setattr(
        ls, "reproject", lambda _src, out, **_kwargs: out.fill(7.0)
    )
    import rasterio

    with rasterio.MemoryFile() as mem:
        with mem.open(
            driver="GTiff",
            width=4,
            height=4,
            count=1,
            dtype="float32",
            crs="EPSG:32749",
            transform=GRID.transform,
        ) as dst:
            dst.write(np.ones((1, 4, 4), dtype="float32"))
        out = ls.read_to_grid(mem.name, GRID)
    assert calls["n"] == 2
    assert (out == 7.0).all()


@pytest.mark.parametrize(
    ("method", "body"), [("GET", None), ("POST", {"page": 2})]
)
def test_stac_search_follows_same_origin(
    monkeypatch: pytest.MonkeyPatch,
    method: str,
    body: dict[str, int] | None,
) -> None:
    href = "https://example.com:443/search?page=2"
    link = {"rel": "next", "href": href, "method": method, "body": body}
    item = {"properties": {"datetime": "2026-01-01T00:00:00Z"}}
    pages = [{"features": [], "links": [link]}, {"features": [item]}]
    open_url = Mock(
        side_effect=[io.BytesIO(json.dumps(p).encode()) for p in pages]
    )
    monkeypatch.setattr(ls.urllib.request, "urlopen", open_url)

    out = ls.stac_search(CATALOG_URL, "test", (0, 0, 1, 1), "2026-01")

    assert out == {"2026-01-01": [item]}
    assert open_url.call_count == 2
    req = open_url.call_args.args[0]
    assert req.full_url == href
    assert req.get_method() == method
    data = None if body is None else json.dumps(body).encode()
    assert req.data == data


@pytest.mark.parametrize(
    "href",
    [
        "https://other.example/search",
        "http://example.com/search",
        "https://example.com:8443/search",
    ],
)
def test_stac_search_rejects_next_origin(
    monkeypatch: pytest.MonkeyPatch, href: str
) -> None:
    page = {"features": [], "links": [{"rel": "next", "href": href}]}
    open_url = Mock(return_value=io.BytesIO(json.dumps(page).encode()))
    req = Mock(wraps=ls.urllib.request.Request)
    monkeypatch.setattr(ls.urllib.request, "urlopen", open_url)
    monkeypatch.setattr(ls.urllib.request, "Request", req)

    with pytest.raises(ValueError, match="catalog HTTPS origin"):
        ls.stac_search(CATALOG_URL, "test", (0, 0, 1, 1), "2026-01")

    req.assert_called_once()
    open_url.assert_called_once()


@pytest.mark.parametrize(
    "url", ["http://example.com/search", "https:///search"]
)
def test_stac_search_rejects_invalid_catalog(
    monkeypatch: pytest.MonkeyPatch, url: str
) -> None:
    req = Mock()
    open_url = Mock()
    monkeypatch.setattr(ls.urllib.request, "Request", req)
    monkeypatch.setattr(ls.urllib.request, "urlopen", open_url)

    with pytest.raises(ValueError, match="must use HTTPS with a host"):
        ls.stac_search(url, "test", (0, 0, 1, 1), "2026-01")

    req.assert_not_called()
    open_url.assert_not_called()
