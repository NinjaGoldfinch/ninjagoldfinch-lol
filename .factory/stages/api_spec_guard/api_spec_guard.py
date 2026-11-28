# api_spec_guard: a custom stage for agent-factory (NinjaGoldfinch/agent-factory,
# docs/STAGES.md). The factory runs it in a sandbox, with no network and no
# secrets, after each task's commit. It reads the task's change on stdin and
# writes a verdict: a change to the committed riot-proxy spec stops the task for
# a person; a change to the generated types without one sends the task back to
# be regenerated or reverted; anything else passes. Agents cannot edit this
# folder, and a change that touches it stops the task, so it changes only
# through a person's pull request.
import json
import sys

data = json.load(sys.stdin)
options = data["options"]
spec = options.get("spec", "openapi/riot-proxy.json")
generated = options.get("generated", "src/lib/api/schema.d.ts")

touched = set()
for changed in data["changed_files"]:
    touched.add(changed["path"])
    if changed.get("old_path"):
        touched.add(changed["old_path"])

if spec in touched:
    verdict = {
        "protocol": 1,
        "outcome": "stop",
        "summary": f"{spec} is riot-proxy's contract; a person must decide on this change.",
        "findings": [],
    }
elif generated in touched:
    verdict = {
        "protocol": 1,
        "outcome": "repair",
        "summary": f"{generated} changed without a change to {spec}.",
        "findings": [
            {
                "file": generated,
                "message": f"generated from {spec}: regenerate it with `just gen` or revert it",
            }
        ],
    }
else:
    verdict = {
        "protocol": 1,
        "outcome": "pass",
        "summary": "The API spec is untouched.",
        "findings": [],
    }

with open(data["result_file"], "w") as out:
    json.dump(verdict, out)
