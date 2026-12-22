import json
from unittest.mock import AsyncMock

import pytest
from lnbits.core.services import lnurl as core_lnurl

from .test_security import terminal

GENERIC = "Cannot process LNURL withdrawal."
BALANCE = "Onvoldoende saldo. Beschikbaar: € 7,72"


@pytest.mark.asyncio
@pytest.mark.parametrize(
    "answer, detail",
    [
        ({"status": "ERROR", "reason": BALANCE}, BALANCE),
        ({"status": "ERROR", "reason": "Max daily limit spent."}, GENERIC),
        ({"status": "ERROR", "reason": f"Intern: {BALANCE}"}, GENERIC),
    ],
)
async def test_only_balance_reason_reaches_the_pos(client, monkeypatch, answer, detail):
    """De hele weg door LNbits, alleen het netwerk is vervangen."""
    _, _, pos = await terminal(client)
    base = f"/tpos/api/v1/tposs/{pos['id']}/invoices"
    invoice = (await client.post(base, json={"amount": 21})).json()
    card = {
        "tag": "withdrawRequest",
        "callback": "https://1.1.1.1/callback",
        "k1": "claim",
        "minWithdrawable": 1000,
        "maxWithdrawable": 21000,
        "defaultDescription": "test",
    }
    sender = AsyncMock(
        side_effect=[(200, {}, json.dumps(body).encode()) for body in (card, answer)]
    )
    monkeypatch.setattr(core_lnurl, "_send_lnurl_request", sender)
    monkeypatch.setattr(core_lnurl, "check_callback_url", lambda _url: None)
    response = await client.post(
        f"{base}/{invoice['bolt11']}/pay", json={"lnurl": "https://1.1.1.1/withdraw"}
    )
    assert response.json() == {"success": False, "detail": detail}
    assert sender.await_count == 2
