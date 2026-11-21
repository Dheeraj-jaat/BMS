#!/usr/bin/env python3
import pathlib, subprocess, shutil, plistlib
root = pathlib.Path(__file__).resolve().parents[1]
app = root / 'releases' / 'AI_CORE Experimental.app'
mac = app / 'Contents' / 'MacOS'
resources = app / 'Contents' / 'Resources' / 'source'
mac.mkdir(parents=True, exist_ok=True)
resources.mkdir(parents=True, exist_ok=True)
for name in ['apps/command-center','packages/vault','packages/model-router','packages/shared-ui','packages/media','packages/documents']:
    shutil.copytree(root/name, resources/name, dirs_exist_ok=True)
(resources/'scripts').mkdir(exist_ok=True)
for name in ['generate-image.py','generate-media.py','media_settings.py','ltx_worker.py','ltx_text_encoder.py','ltx_decode.py','edit-media.py','extract-document.py']:
    shutil.copy2(root/'scripts'/name,resources/'scripts'/name)
with (app/'Contents'/'Info.plist').open('wb') as f:
    plistlib.dump({'CFBundleIdentifier':'local.aicore.development','CFBundleName':'AI_CORE','CFBundleExecutable':'AI_CORE','CFBundlePackageType':'APPL','CFBundleShortVersionString':'0.1.6','CFBundleVersion':'5','LSMinimumSystemVersion':'13.0','NSHighResolutionCapable':True,'NSAppTransportSecurity':{'NSAllowsLocalNetworking':True}},f)
subprocess.run(['swiftc','-O','-framework','Cocoa','-framework','WebKit',str(root/'apps/launcher/main.swift'),'-o',str(mac/'AI_CORE')],check=True)
subprocess.run(['codesign','--force','--sign','-',str(app)],check=True)
subprocess.run(['codesign','--verify','--deep','--strict',str(app)],check=True)
print('Built and verified ad-hoc development signature:',app)
print('Not Developer-ID signed or notarized. Requires host Node.js.')
