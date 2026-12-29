// Solo revisión local del ejecutor; no se abre SQL ni un host institucional.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const path=fileURLToPath(new URL('../scripts/sql/bloque6/preflight-block7.ps1',import.meta.url));
const source=readFileSync(path,'utf8');

test('preflight B7 valida manifiestos y memoria antes del inventario y catálogo',()=>{
  assert.ok(source.indexOf("$stage='MANIFESTS'")<source.indexOf('$connection.Open()'));
  assert.ok(source.indexOf("Read-Step 'MEMORY_FLAGS'")<source.indexOf("Read-Step ('COUNT_'+$table)"));
  assert.ok(source.indexOf('Assert-Read ($memory.physicalLow -eq $false -and $memory.virtualLow -eq $false)')<source.indexOf("Read-Step 'CATALOG_VERIFIER_R1'"));
  assert.match(source,/CommandTimeout=10/);assert.match(source,/Connect Timeout=5/);
  assert.match(source,/Data Source=lpc:\.\\PAIPOC;Initial Catalog=pai_poc_dev/);
  assert.match(source,/verifiers\/0001_initial\/r1/);
  assert.doesNotMatch(source,/\b(?:INSERT|UPDATE|DELETE|ALTER|DROP|GRANT|BACKUP|RESTORE)\b/i);
  assert.doesNotMatch(source,/while\s*\(\s*\$true\s*\)/i);
  assert.match(source,/\$connection.Dispose\(\)/);
});

test('preflight B7: parser PowerShell y condición real rechazan presión de memoria o flags ausentes',{skip:process.platform!=='win32'},()=>{
  const quoted=path.replaceAll("'","''");
  const code=`$ErrorActionPreference='Stop'; $tokens=$null; $errors=$null; [void][Management.Automation.Language.Parser]::ParseFile('${quoted}',[ref]$tokens,[ref]$errors); if($errors.Count){exit 1}; $source=[IO.File]::ReadAllText('${quoted}'); $match=[regex]::Match($source,'(?m)^ Assert-Read \\((\\$memory[^\\r\\n]+)\\)\\r?$'); if(-not $match.Success){exit 2}; $check=[scriptblock]::Create($match.Groups[1].Value); foreach($case in @(@{physicalLow=$false;virtualLow=$false;expected=$true},@{physicalLow=$true;virtualLow=$false;expected=$false},@{physicalLow=$false;virtualLow=$true;expected=$false},@{physicalLow=$true;virtualLow=$true;expected=$false},@{expected=$false})){ $memory=$case; if((& $check) -ne $case.expected){exit 3} }; 'OK'`;
  const output=execFileSync('powershell.exe',['-NoLogo','-NoProfile','-NonInteractive','-Command',code],{encoding:'utf8',timeout:10000,windowsHide:true});
  assert.equal(output.trim(),'OK');
});

test('diagnóstico B7 no expone mensajes, credenciales, filas de usuario o comandos de recuperación',()=>{
  assert.doesNotMatch(source,/\.Message|\.StackTrace|Get-Credential|Read-Host|SELECT \*/i);
  assert.match(source,/\$evidence.sqlNumber=\$failure.Number/);
  assert.match(source,/\$evidence.errorClass=\$failure.GetType\(\).Name/);
  assert.match(source,/separateExistingAdministrator=\$true/);
  assert.match(source,/restrictedIdentity -eq 0/);
});
