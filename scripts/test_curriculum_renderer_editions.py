"""Exercise a registered English drawing without modifying the course or its historic manifests."""
from __future__ import annotations

import importlib.util
import io
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

import curriculum_image_renderer_provenance as renderer
import curriculum_package_pillow_provenance as pillow


GOAL = "3b6fa042-af1e-5c48-a9d0-798a2ab876d0"  # Magnitude of a planar vector
RESOURCE = f"goal-resource:{GOAL}:0:en"
MANIFEST = "proof/english-vector/manifest.json"
ENGLISH_DRAWINGS = Path(__file__).resolve().parents[1] / (
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-english-drawings-20261228-renderer-v1/replay.py")
DRIVER = '''from argparse import ArgumentParser
from PIL import Image, ImageDraw

parser = ArgumentParser()
parser.add_argument("--goal", required=True)
parser.add_argument("--edition", required=True, choices=["en"])
parser.add_argument("--output", required=True)
args = parser.parse_args()
image = Image.new("RGB", (240, 160), "white")
pen = ImageDraw.Draw(image)
pen.line([(32, 125), (152, 125), (152, 35)], fill="gray", width=2)
pen.line([(32, 125), (152, 35)], fill="navy", width=3)
pen.polygon([(152, 35), (142, 38), (148, 45)], fill="navy")
pen.text((78, 129), "4 units", fill="black")
pen.text((158, 72), "3 units", fill="black")
pen.text((27, 38), "Length: 5 units", fill="navy")
image.save(args.output, format="PNG")
'''


def write_english_fixture(root: Path) -> dict:
    """Supply the fixture's own driver, bytes, prompt, source metadata and independently pinned manifest."""
    directory = Path(MANIFEST).parent
    program = directory / "replay.py"
    source_meta = directory / "source.json"
    name = f"{GOAL}.en.png"
    artifact = f"assets/goal-visualizations/mathematik/{GOAL}/{name}"
    archive = Path("curricula/DE/Gymnasium/visualizations/mathematik") / GOAL / name
    public = Path("app/public") / artifact
    prompt = archive.with_suffix(".prompt.md")
    for path in (directory, archive.parent, public.parent):
        (root / path).mkdir(parents=True, exist_ok=True)
    (root / program).write_text(DRIVER, encoding="utf-8")
    command = ["python3", "-B", str(program), "--goal", GOAL, "--edition", "en", "--output",
               "tmp/renderer-replay/" + name]
    subprocess.run([sys.executable, *command[1:-1], str(root / public)], cwd=root, check=True)
    payload = (root / public).read_bytes()
    (root / archive).write_bytes(payload)
    digest = renderer.sha256(payload)
    (root / prompt).write_text(
        f"# English vector length diagram\n\n- Provider: {pillow.PROVIDER}\n"
        f"- SkillPilot-ID: `{GOAL}`\n- Quellbild: `{name}`\n- Public Asset: `/{artifact}`\n\n"
        "Draw the 4-unit and 3-unit components at one scale, and label the 5-unit length in English.\n",
        encoding="utf-8")
    (root / source_meta).write_text(json.dumps({"goalId": GOAL, "assetSha256": digest, "provider": pillow.PROVIDER}))
    def file_record(path: Path) -> dict:
        data = (root / path).read_bytes()
        return {"path": str(path), "sha256": renderer.sha256(data), "bytes": len(data)}
    row = {
        "ownerGoalId": GOAL, "resourceId": RESOURCE, "artifactPath": artifact,
        "output": {**file_record(archive), "publicPath": str(public)},
        "prompt": file_record(prompt), "declaredProvider": pillow.PROVIDER, "originProvider": pillow.PROVIDER,
        "declaredLicense": "CC-BY-4.0", "programPath": str(program), "programSha256": file_record(program)["sha256"],
        "command": command, "sourceMetadataPath": str(source_meta), "techniqueKind": "own-program",
        "measuredReplaySha256": digest, "measuredReplayBytes": len(payload),
        "reproduction": "byte-identical", "rightsDecision": "pending-human-review",
    }
    manifest = {"schemaVersion": 1, "files": [file_record(program), file_record(source_meta)], "records": [row]}
    (root / MANIFEST).write_text(json.dumps(manifest), encoding="utf-8")
    return row


class RendererEditionsTest(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.row = write_english_fixture(self.root)
        digest = renderer.sha256((self.root / MANIFEST).read_bytes())
        manifests = patch.dict(renderer.ENGLISH_MANIFESTS_BY_SUBJECT, {"mathematik": {MANIFEST: digest}})
        manifests.start()
        self.addCleanup(manifests.stop)

    def test_exact_english_resource_has_its_own_replay_and_pending_rights(self):
        records = renderer.load_records(self.root, english=True, replay=True)
        self.assertEqual(list(records), [RESOURCE])
        for general, historical in (({}, {GOAL: {}}), ({GOAL: {}}, {})):
            row = renderer.resource_authority(general, records, historical, owner_goal_id=GOAL,
                                              resource_id=RESOURCE, english=True)
            binding = dict(owner_goal_id=GOAL, resource_id=RESOURCE, provider=pillow.PROVIDER,
                           artifact_path=row["artifactPath"], asset_sha256=row["output"]["sha256"],
                           asset_bytes=row["output"]["bytes"], prompt_path=row["prompt"]["path"],
                           prompt_sha256=row["prompt"]["sha256"])
            self.assertEqual(renderer.match_resource(row, **binding)["rightsDecision"], "pending-human-review")
            for key, wrong in (("resource_id", RESOURCE[:-3]), ("owner_goal_id", "another-goal"),
                               ("prompt_path", "prompt.de.md"), ("asset_sha256", "0" * 64)):
                with self.subTest(key=key), self.assertRaises(ValueError):
                    renderer.match_resource(row, **(binding | {key: wrong}))
            with self.assertRaisesRegex(ValueError, "own registered provenance"):
                renderer.resource_authority(general, {}, historical, owner_goal_id=GOAL,
                                            resource_id=RESOURCE, english=True)
        self.assertIsNone(renderer.resource_authority({}, {}, {}, owner_goal_id=GOAL,
                                                      resource_id=RESOURCE, english=True))

    def test_an_unrelated_english_jpeg_keeps_its_ordinary_image_contract(self):
        from PIL import Image
        import compile_curriculum_release_model as compiler

        owner = "7c978529-ce62-5adc-897f-24ea80babbc8"
        resource_id = f"goal-resource:{owner}:0"
        folder = f"/assets/goal-visualizations/mathematik/{owner}"
        link = {"type": "goal-visualization", "resourceType": "image", "url": f"{folder}/{owner}.jpg",
                "urlEn": f"{folder}/{owner}.en.jpeg", "reviewStatusEn": "pending"}
        resource = {"resourceKind": "goal-visualization", "ownerGoalId": owner, "resourceId": resource_id,
                    "provider": "Google Gemini / Nano Banana Pro"}
        public = self.root / "app/public"
        english_path = public / link["urlEn"].lstrip("/")
        english_path.parent.mkdir(parents=True)
        Image.new("RGB", (8, 8), "teal").save(english_path, format="JPEG")
        images, inputs = [], []
        with patch.object(compiler, "REPO_ROOT", self.root):
            compiler.add_resource_language_editions(resource, link, public, inputs, images)
        [edition] = images
        self.assertEqual((edition["resourceId"], edition["mediaType"], edition["reviewStatus"]),
                         (resource_id + ":en", "image/jpeg", "pending"))
        self.assertEqual(inputs[0]["sha256"], renderer.sha256(english_path.read_bytes()).split(":")[1])
        self.assertIsNone(renderer.resource_authority({GOAL: {}}, {}, {}, owner_goal_id=owner,
                                                      resource_id=edition["resourceId"], english=True))

    def test_changed_bytes_and_a_primary_command_are_rejected(self):
        public = self.root / self.row["output"]["publicPath"]
        original = public.read_bytes()
        public.write_bytes(original + b"changed")
        with self.assertRaisesRegex(ValueError, "bytes differ"):
            renderer.load_records(self.root, english=True)
        public.write_bytes(original)
        path = self.root / MANIFEST
        manifest = json.loads(path.read_bytes())
        manifest["records"][0]["command"] = [arg for arg in self.row["command"] if arg not in ("--edition", "en")]
        path.write_text(json.dumps(manifest))
        with patch.dict(renderer.ENGLISH_MANIFESTS_BY_SUBJECT,
                        {"mathematik": {MANIFEST: renderer.sha256(path.read_bytes())}}):
            with self.assertRaisesRegex(ValueError, "command"):
                renderer.load_records(self.root, english=True)


class EnglishDrawingsTest(unittest.TestCase):
    def test_an_area_is_filled_with_a_colour_or_with_a_piece_of_the_german_drawing(self):
        from PIL import Image

        spec = importlib.util.spec_from_file_location("english_drawings", ENGLISH_DRAWINGS)
        program = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(program)
        expected = Image.new("RGB", (12, 8), "white")  # dotted paper
        for x in range(0, 12, 3):
            expected.putpixel((x, 4), (200, 150, 0))
        german = expected.copy()
        german.paste("navy", (4, 2, 9, 6))  # a label that hides a dot
        expected.paste("red", (10, 0, 12, 1))
        with tempfile.TemporaryDirectory() as directory, patch.object(program, "ROOT", Path(directory)):
            drawing = Path(directory) / "app/public/drawing.png"
            drawing.parent.mkdir(parents=True)
            german.save(drawing)
            plan = {"goalId": GOAL, "original": {"path": drawing.name, "sha256": program.sha256(drawing.read_bytes())},
                    "cover": [[3, 2, 10, 6, [0, 2, 3, 6]], [10, 0, 12, 1, "#ff0000"]], "labels": []}
            drawn = Image.open(io.BytesIO(program.draw(plan)))
        self.assertEqual(drawn.tobytes(), expected.tobytes())


if __name__ == "__main__":
    unittest.main()
