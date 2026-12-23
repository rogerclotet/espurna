import unittest
from unittest.mock import patch

from scripts import retry_ios_runner as runner


class RunnerRetryTest(unittest.TestCase):
    def setUp(self):
        self.job = dict(id=42, name="submit", conclusion="cancelled", labels=["xcode-27"],
                        runner_id=0, runner_name="", steps=[])
        self.annotations = [{"message": runner.NO_RUNNER}]
        self.run = dict(run_attempt=2, conclusion="failure")

    def calls(self):
        with patch.object(runner, "api", side_effect=[
            {"jobs": [self.job]}, self.annotations, self.run, None
        ]) as api:
            runner.retry(123, 2)
            return api.call_args_list

    def test_only_retries_the_unassigned_job(self):
        for name in ("build", "submit"):
            self.job["name"] = name
            calls = self.calls()
            self.assertEqual(calls[0].args, ("actions/runs/123/attempts/2/jobs",))
            self.assertEqual(calls[1].args, ("check-runs/42/annotations",))
            self.assertEqual(calls[2].args, ("actions/runs/123",))
            self.assertEqual(calls[3].args, ("actions/jobs/42/rerun",))
            self.assertEqual(calls[3].kwargs, {"method": "POST"})

    def test_skips_started_jobs_and_other_failures(self):
        for change in (dict(steps=[{}]), dict(runner_name="hosted"), dict(runner_id=1),
                       dict(conclusion="failure"), dict(name="other"), dict(labels=["self-hosted"])):
            with self.subTest(change=change), patch.dict(self.job, change):
                self.assertEqual(len(self.calls()), 1)
        self.annotations = [{"message": "Cancelled by user"}]
        self.assertEqual(len(self.calls()), 2)

    def test_skips_stale_or_cancelled_runs(self):
        for change in (dict(run_attempt=3), dict(conclusion="cancelled")):
            with patch.dict(self.run, change):
                self.assertEqual(len(self.calls()), 3)
