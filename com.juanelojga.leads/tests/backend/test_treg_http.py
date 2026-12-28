"""Wire contract at the standard-library HTTPS boundary. No network is opened."""

import json
import unittest
from typing import Any
from unittest.mock import MagicMock, patch

import treg


class Contract(unittest.TestCase):
    def setUp(self) -> None:
        fake = patch("treg.HTTPSConnection", autospec=True)
        self.client = fake.start()
        self.addCleanup(fake.stop)
        self.http = self.client.return_value
        self.key = "fixture-" + self.id()
        self.call = treg.Call("check", {"email": "candidate@atlas.example"}, "stable-key", 5000)

    def response(self, status: int, body: dict[str, Any], **headers: str) -> MagicMock:
        reply = MagicMock()
        reply.status = status
        reply.read.return_value = json.dumps(body).encode()
        reply.getheaders.return_value = list(headers.items())
        self.http.getresponse.return_value = reply
        return reply

    def test_preview_and_mock_keys_never_reach_https(self) -> None:
        self.assertTrue(treg.mocked({"TRICK_ID": "fixture", "PANA_TRICK_PREVIEW": "1"}))
        self.assertTrue(treg.mocked({}))
        self.assertFalse(treg.mocked({"TRICK_ID": "fixture"}))
        with self.assertRaises(PermissionError):
            treg.balance("mock", mock=False)
        self.assertEqual(treg.balance("mock", mock=True), 25_000_000)
        self.assertEqual(treg.call("mock", self.call, mock=True).outcome, "unclear")
        self.client.assert_not_called()

    def test_team_balance_uses_only_the_authenticated_org(self) -> None:
        self.http.getresponse.side_effect = [
            self.response(200, {"org_id": 45}),
            self.response(200, {"balance_micro": 15003}),
        ]
        self.assertEqual(treg.balance(self.key, mock=False), 15003)
        self.assertEqual(
            [c.args for c in self.http.request.call_args_list],
            [("GET", "/auth/me"), ("GET", "/orgs/45/balance?limit=1")],
        )
        self.assertEqual(self.http.close.call_count, 2)

    def test_paid_wire_format_routes_without_naming_a_provider(self) -> None:
        person = {
            "name": "A Example",
            "title": "CTO",
            "company": "Atlas",
            "domain": "atlas.example",
        }
        company = {"company": "Atlas", "domain": "atlas.example", "titles": ["CTO"]}
        search = {"q": "Health software", "limit": 1, "cursor": "next"}
        cases = [
            ("people.email.verify", self.call, self.call.payload),
            (
                "people.email.find",
                treg.Call("email_lookup", person, "key2", 30000),
                {"full_name": "A Example", "domain": "atlas.example"},
            ),
            (
                "people.search",
                treg.Call("people_lookup", company, "key3", 30000, 4),
                {"company_domain": "atlas.example", "title": ["CTO"], "limit": 4},
            ),
            ("companies.search", treg.Call("company_lookup", search, "key4", 30000), search),
        ]
        for path, job, payload in cases:
            self.response(200, {"output": {}, "_treg": {"charged_micro": 5}})
            result = treg.call(self.key, job, mock=False)
            self.assertEqual(result.cost, 5)
            self.assertEqual(self.client.call_args.args, ("treg.to",))
            call = self.http.request.call_args
            self.assertEqual(call.args, ("POST", "/call/treg." + path))
            self.assertEqual(json.loads(call.kwargs["body"]), payload)
            headers = call.kwargs["headers"]
            self.assertEqual(headers["Idempotency-Key"], job.key)
            self.assertEqual(headers["X-Treg-Token"], self.key)
            self.assertEqual(
                headers["X-Treg-Route-Max-Cost"], "0.005" if job.kind == "check" else "0.03"
            )
            if job.kind == "email_lookup":
                self.assertEqual(headers["X-Treg-Route"], "flash")
                self.assertEqual(headers["X-Treg-Route-Domain-Match"], "strict")
            if job.kind == "people_lookup":
                self.assertEqual(headers["X-Treg-Route-Strict-Filters"], "1")

    def test_replay_uses_the_original_cost_and_only_a_positive_verdict_verifies(self) -> None:
        for value, expected in [
            ({"status": "deliverable", "valid": True}, "valid"),
            ({"status": "valid", "valid": False}, "unclear"),
            ({"status": "valid", "valid": "false"}, "unclear"),
            ({"status": "accept-all", "valid": True}, "accept_all"),
            ({"status": "undeliverable"}, "invalid"),
            ({"verified": True}, "unclear"),
        ]:
            self.response(
                200,
                {"output": value},
                **{
                    "X-Treg-Cost-Micro": "0",
                    "X-Treg-Original-Cost-Micro": "2943",
                    "X-Treg-Served-By": "verifier",
                    "X-Treg-Idempotent-Replay": "true",
                },
            )
            result = treg.call(self.key, self.call, mock=False)
            self.assertEqual(
                (result.outcome, result.provider, result.cost), (expected, "verifier", 2943)
            )

    def test_replay_without_original_price_never_turns_a_possible_charge_into_zero(self) -> None:
        self.response(
            200,
            {"output": {"status": "valid"}},
            **{"X-Treg-Cost-Micro": "0", "X-Treg-Idempotent-Replay": "true"},
        )
        with self.assertRaises(treg.UnavailableError):
            treg.call(self.key, self.call, mock=False)

    def test_unclassified_server_errors_cannot_release_an_uncertain_charge(self) -> None:
        self.response(500, {"detail": "temporary"})
        with self.assertRaises(TimeoutError):
            treg.call(self.key, self.call, mock=False)
        self.response(502, {"error": "route_failed"})
        with self.assertRaises(treg.RefusedError):
            treg.call(self.key, self.call, mock=False)

    def test_billed_empty_result_is_accounted_even_if_http_404(self) -> None:
        self.response(
            404,
            {"detail": "empty"},
            **{"X-Treg-Cost-Micro": "1200", "X-Treg-Result-State": "empty"},
        )
        result = treg.call(
            self.key,
            treg.Call("email_lookup", {"name": "A", "domain": "atlas.example"}, "key", 3000),
            mock=False,
        )
        self.assertEqual((result.outcome, result.cost), ("miss", 1200))

    def test_errors_do_not_expose_response_or_assume_zero_charge(self) -> None:
        cases: list[tuple[int, dict[str, Any], type[OSError]]] = [
            (401, {}, PermissionError),
            (402, {"error": "insufficient_balance"}, treg.BalanceError),
            (403, {"error": "funds_required"}, treg.BalanceError),
            (402, {"error": "route_max_cost"}, treg.RefusedError),
            (409, {}, TimeoutError),
            (410, {}, treg.UnavailableError),
            (202, {}, treg.UnavailableError),
            (200, {"output": {"status": "valid"}}, treg.UnavailableError),
            (200, {"output": {}, "_treg": {"charged_micro": -1}}, treg.UnavailableError),
            (200, {"output": {}, "_treg": {"charged_micro": 0.8}}, treg.UnavailableError),
            (200, {"output": {}, "_treg": {"charged_micro": True}}, treg.UnavailableError),
        ]
        for status, body, kind in cases:
            self.response(status, {**body, "detail": self.key})
            with self.assertRaises(kind) as problem:
                treg.call(self.key, self.call, mock=False)
            self.assertNotIn(self.key, str(problem.exception))
