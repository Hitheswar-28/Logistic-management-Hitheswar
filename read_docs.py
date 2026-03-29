import zipfile
import re
import xml.etree.ElementTree as ET

def extract(path):
    try:
        with zipfile.ZipFile(path) as z:
            xml = z.read('word/document.xml')
            tree = ET.fromstring(xml)
            namespaces = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
            texts = tree.findall('.//w:t', namespaces)
            return "".join([t.text for t in texts if t.text])
    except Exception as e:
        return str(e)

content1 = extract("LMS_PRD.docx")
content2 = extract("Logistics Management System design doc.docx")

with open("docs_output_utf8.txt", "w", encoding="utf-8") as f:
    f.write("=== LMS_PRD.docx ===\n")
    f.write(content1 + "\n\n")
    f.write("=== Logistics Management System design doc.docx ===\n")
    f.write(content2 + "\n\n")
