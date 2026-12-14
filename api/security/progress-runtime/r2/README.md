# B11: autorización directa R2

Aplicada el 11/12/2026 tras autorización explícita del destinatario PAIPOC_Test. R1 se conserva como evidencia histórica del rol vacío; no se modificó su verificador ni las migraciones 0001/0002.

Se concedieron exclusivamente cuatro SELECT sobre ActivityGoals, ReportEvidence, ReportSubmissions y EvidenceVerifications; tres INSERT sobre ReportEvidence, ReportSubmissions y EvidenceVerifications; y UPDATE únicamente de IdempotencyRecords.OutcomeProgressJson. Sin membresías, DELETE, DDL, permisos generales ni GRANT OPTION.

`manifest.json` fija los bytes del verificador y del lote. La huella inicial de seguridad permanece `7a15da5f97e76f389b8862eafb4cb9a7e18c44cad5e690c1ef9653b81f9591a3`. La huella posterior comprobada independientemente es `69b40e79371bbbd089a02cef620c01f677fd64ffc72898499ec283d675b19ccf`. El catálogo histórico permanece `7095e48df8901255e71c2a2704359b3e049f55d3a48a7707b99b2a670f138ac9`.

El verificador compara todos los permisos y membresías de servidor/base, normalizando exclusivamente las ocho filas directas autorizadas. Exige SID y tipo de principal Windows exactos. No normaliza otros destinatarios ni sustituye permisos efectivos por membresía supuesta.

La comprobación bajo la consola real PAIPOC_Test devolvió PROGRESS_READ_ONLY, SqlUnitOfWork, progressEnabled=true, restrictedSqlIdentityVerified=true y writes=0. No se crearon fixtures SQL. La disponibilidad técnica no habilita escrituras React ni envío institucional.

Comprobación reproducible, solo bajo PAIPOC_Test:

```powershell
& 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' 'D:/PAI/pai-digital-react/api/scripts/check-progress-runtime.mjs' --check
```

No volver a ejecutar concesiones para probar formularios. `grant-progress-direct.ps1` sin Apply revisa archivos; Apply es una operación administrativa explícita y no forma parte del arranque.
