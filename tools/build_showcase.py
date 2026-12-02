"""Build an isolated in-memory design demo. Never reads or writes a real vault."""
from pathlib import Path
import runpy
root=Path(__file__).resolve().parents[1]
runpy.run_path(str(root/'merge.py'),run_name='__main__')
page=(root/'dist/dune.html').read_text()
script=(root/'src/showcase.js').read_text()
page=page.replace("const DUNE_VAULT_KEY = 'dune_vault_v1';","const DUNE_VAULT_KEY = 'dune_design_demo_isolated_v1';")
page=page.replace('  boot();','  bootShowcase();',1)
page=page.replace('</script>\n</body>',script+'\n</script>\n</body>')
(root/'dist/design-preview.html').write_text(page)
print('showcase: dist/design-preview.html (in-memory sample ledger)')
