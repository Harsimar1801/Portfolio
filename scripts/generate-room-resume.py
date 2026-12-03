"""Regenerate the chamber's one-page portfolio snapshot using Node and ReportLab."""
from pathlib import Path
import json
import subprocess
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer

ROOT = Path(__file__).resolve().parents[1]
source = """
import {profile} from './src/data/profile.js';
import {projects} from './src/data/projects.js';
console.log(JSON.stringify({profile,projects:projects.filter(p=>p.featured)}));
"""
records = json.loads(subprocess.check_output(
    ["node", "--input-type=module", "-e", source], cwd=ROOT, encoding="utf8"))
profile = records["profile"]
target = ROOT / "public/assets/resume/portfolio-resume.pdf"
target.parent.mkdir(parents=True, exist_ok=True)
doc = SimpleDocTemplate(str(target), pagesize=A4, title=profile["name"] + " | Portfolio résumé",
                        leftMargin=49, rightMargin=49, topMargin=42, bottomMargin=36)
story = []


def line(value, size=10.5, leading=14, color="#273948", bold=False, after=4):
    style = ParagraphStyle("line", fontName="Helvetica-Bold" if bold else "Helvetica",
                           fontSize=size, leading=leading, spaceAfter=after, textColor=colors.HexColor(color))
    story.append(Paragraph(escape(value).replace("\n", "<br/>"), style))


def heading(value):
    story.append(Spacer(1, 8))
    line(value.upper(), 10, 13, "#24666A", True, 5)


line(profile["name"], 26, 30, "#112739", True)
line(profile["role"] + "  |  " + profile["education"], 10)
line("   •   ".join(filter(None, [profile["contact"]["email"], profile["contact"]["phone"]])), 10)
heading("Profile")
line(profile["introduction"] + " " + profile["about"].split("\n\n")[0])
heading("Education")
for record in profile["educationRecords"]:
    line(record["title"], bold=True)
    line("  ·  ".join(record["description"].splitlines()))
heading("Selected projects")
for project in records["projects"]:
    line(project["title"], bold=True)
    line(project["shortDescription"] + "  |  " + project["status"].lower())
    line("  ·  ".join(project["technologies"]), size=9.5, color="#435466")
heading("Student leadership")
for record in profile["experience"]:
    line(record["title"], bold=True)
    line(record["description"].splitlines()[0] + ". " + record["description"].splitlines()[-1])
doc.build(story)
