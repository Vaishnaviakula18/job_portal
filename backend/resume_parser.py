import html
import io
import os
import re
import zipfile

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}
MAX_TEXT_CHARS = 200_000
MAX_DOCX_XML_BYTES = 20_000_000
MAX_PDF_PAGES = 20


class ResumeError(ValueError):
    """Raised with a message that is safe to show to the user."""


def extract_text(filename, data):
    """Return the plain text of an uploaded resume (.pdf, .docx or .txt).

    Everything happens in memory. The upload is never written to disk.
    """
    extension = os.path.splitext((filename or "").lower())[1]

    if extension == ".txt":
        text = data.decode("utf-8", errors="ignore")
    elif extension == ".docx":
        text = _docx_text(data)
    elif extension == ".pdf":
        text = _pdf_text(data)
    elif extension == ".doc":
        raise ResumeError("Old .doc files are not supported. Please save your resume as .docx or PDF.")
    else:
        raise ResumeError("Unsupported file type. Please upload a PDF, DOCX or TXT file.")

    return text[:MAX_TEXT_CHARS]


def _docx_text(data):
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            info = archive.getinfo("word/document.xml")
            if info.file_size > MAX_DOCX_XML_BYTES:
                raise ResumeError("This .docx file is too large to read.")
            xml = archive.read(info).decode("utf-8", errors="ignore")
    except (zipfile.BadZipFile, KeyError):
        raise ResumeError("Could not read this .docx file.")

    xml = xml.replace("</w:p>", "\n").replace("<w:tab/>", " ")
    return html.unescape(re.sub(r"<[^>]+>", "", xml))


def _pdf_text(data):
    try:
        from pypdf import PdfReader
    except ImportError:
        raise ResumeError("PDF support needs the 'pypdf' package (pip install pypdf).")

    try:
        reader = PdfReader(io.BytesIO(data))
        if reader.is_encrypted:
            raise ResumeError("This PDF is password protected.")
        return "\n".join((page.extract_text() or "") for page in reader.pages[:MAX_PDF_PAGES])
    except ResumeError:
        raise
    except Exception:
        raise ResumeError("Could not read this PDF file.")


def find_skills(text, vocabulary):
    """Return the skills from `vocabulary` that appear in `text` (whole words only)."""
    lowered = text.lower()
    found = []
    for skill in vocabulary:
        pattern = r"(?<![a-z0-9])" + re.escape(skill.lower()) + r"(?![a-z0-9&])"
        if re.search(pattern, lowered):
            found.append(skill)
    return found
