"""Read-only source check. Prints formulas/provenance only, never cells with institutional data or caches."""
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET
import hashlib
import json
import sys

def inspect():
    root = Path(__file__).resolve().parents[2]
    reference = json.loads((root / 'api/references/pai2026-formulas.json').read_text(encoding='utf-8'))
    source = Path(sys.argv[1]) if len(sys.argv) == 2 else root / 'insumos/planeacion' / reference['source']
    if len(sys.argv) > 2 or hashlib.sha256(source.read_bytes()).hexdigest() != reference['sha256']:
        raise ValueError('SOURCE_NOT_CONFIRMED')
    ns = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
    found = {}
    with ZipFile(source) as archive:
        relations = {r.attrib['Id']: r.attrib['Target'] for r in ET.fromstring(archive.read('xl/_rels/workbook.xml.rels'))}
        for sheet in ET.fromstring(archive.read('xl/workbook.xml')).find('m:sheets', ns):
            if not any(f['sheet'] == sheet.attrib['name'] for f in reference['formulas']):
                continue
            target = relations[sheet.attrib['{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id']]
            path = target.lstrip('/') if target.startswith('/') else 'xl/' + target
            for cell in ET.fromstring(archive.read(path)).findall('.//m:sheetData/m:row/m:c', ns):
                formula = cell.find('m:f', ns)
                if formula is not None and formula.text:
                    found[(sheet.attrib['name'], cell.attrib['r'])] = '=' + formula.text
    for formula in reference['formulas']:
        if found.get((formula['sheet'], formula['cell'])) != formula['formula']:
            raise ValueError('FORMULA_NOT_CONFIRMED')
    return {'status': 'OK', 'sourceSha256': reference['sha256'], 'formulas': reference['formulas'], 'institutionalValuesCopied': False, 'writes': 0}

if __name__ == '__main__':
    try:
        print(json.dumps(inspect(), ensure_ascii=True))
    except Exception:
        print(json.dumps({'status': 'FAILED', 'category': 'SOURCE_FORMULAS_NOT_CONFIRMED', 'writes': 0}))
        sys.exit(1)
