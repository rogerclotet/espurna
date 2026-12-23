"""Retry a release job only when GitHub never assigned its hosted runner."""

import json
import os
import subprocess

NO_RUNNER = "The job was not acquired by Runner of type hosted even after multiple attempts"


def api(path, method="GET"):
    result = subprocess.check_output(
        ["gh", "api", "--method", method, f"repos/{os.environ['GITHUB_REPOSITORY']}/{path}"]
    )
    return json.loads(result) if result.strip() else None


def retry(run_id, attempt):
    path = f"actions/runs/{run_id}"
    jobs = api(f"{path}/attempts/{attempt}/jobs")["jobs"]
    for job in jobs:
        if (job["name"] not in ("build", "submit")
                or job["conclusion"] != "cancelled"
                or job["labels"] != ["xcode-27"]
                or job["runner_id"] or job["runner_name"] or job["steps"]):
            continue

        job_id = job["id"]
        annotations = api(f"check-runs/{job_id}/annotations")
        if not any(item["message"] == NO_RUNNER for item in annotations):
            continue

        # A manual retry may already have started since the completion event.
        run = api(path)
        if run["run_attempt"] != attempt or run["conclusion"] != "failure":
            return

        print(f"Requesting a fresh runner for {job['name']} job {job_id}")
        api(f"actions/jobs/{job_id}/rerun", method="POST")
        return

    print("No hosted runner allocation failure to retry.")


if __name__ == "__main__":
    retry(int(os.environ["RUN_ID"]), int(os.environ["ATTEMPT"]))
