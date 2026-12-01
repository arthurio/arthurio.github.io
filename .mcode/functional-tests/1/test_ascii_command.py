"""Functional tests: `ascii` command driven through the real built site in Chromium."""
import json, os, pathlib, subprocess
import pytest, requests

BASE = f"http://localhost:{os.environ.get('PORT', '4173')}"
HERE = pathlib.Path(__file__).parent
REPO = HERE.parents[2]
CATS = {
    "company": ["modelcode", "notivize"],
    "software": ["terminal", "python", "typescript", "git"],
    "devops": ["docker", "kubernetes", "pipeline"],
    "security": ["lock", "shield", "skull"],
}
NAMES = [n for v in CATS.values() for n in v]


def drive(items):
    p = subprocess.run(["node", str(HERE / "drive.mjs"), BASE, json.dumps(items)],
                       cwd=REPO, capture_output=True, text=True, timeout=90)
    assert p.returncode == 0, p.stderr
    return json.loads(p.stdout)


def run(cmd):
    return drive([cmd])[0]["lines"]


@pytest.fixture(autouse=True, scope="module")
def app_up():
    assert requests.get(BASE + "/", timeout=10).status_code == 200


def texts(lines):
    return [l["text"] for l in lines[1:]]  # drop echoed input


def test_ascii_list_shows_categories_and_names():
    for cmd in ("ascii", "ascii list"):
        out = "\n".join(texts(run(cmd)))
        for cat, names in CATS.items():
            assert cat in out
            for n in names:
                assert n in out


@pytest.mark.parametrize("name", ["docker", "DOCKER", "Docker"])
def test_ascii_name_case_insensitive(name):
    lines = run(f"ascii {name}")
    assert lines[1]["kind"].endswith("heading") and "docker" in lines[1]["text"]
    assert "devops" in lines[1]["text"]
    assert len(lines) > 3  # heading + art lines


def test_ascii_category_prints_all_pieces():
    out = "\n".join(texts(run("ascii security")))
    for n in CATS["security"]:
        assert f"{n} (security)" in out


def test_ascii_unknown_returns_error_and_usage():
    lines = run("ascii nosuchthing")
    assert lines[1]["kind"].endswith("error") and "nosuchthing" in lines[1]["text"]
    assert "usage: ascii [name|list|category]" in lines[2]["text"]


def test_tab_completion_includes_list_categories_names():
    res = drive([{"type": "tab", "text": "ascii li"}, {"type": "tab", "text": "ascii dock"},
                 {"type": "tab", "text": "ascii sec"}, {"type": "tab", "text": "ascii ku"},
                 {"type": "tab", "text": "ascii s"}])
    assert res[0]["value"].strip() == "ascii list"
    assert res[1]["value"].strip() == "ascii docker"
    assert res[2]["value"].strip() == "ascii security"
    assert res[3]["value"].strip() == "ascii kubernetes"
    # ambiguous prefix lists candidates (categories and names)
    for cand in ("security", "shield", "skull", "software"):
        assert cand in res[4]["output"]


def test_help_includes_ascii():
    lines = run("help")
    assert any("ascii" in l["text"] for l in lines[1:])


def test_all_art_lines_within_60_columns():
    for cmd in [f"ascii {c}" for c in CATS]:
        for l in run(cmd)[1:]:
            assert len(l["text"]) <= 60, (cmd, l["text"])
