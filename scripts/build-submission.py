from pathlib import Path
import json, math
from PIL import Image, ImageDraw, ImageFont
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from pptx import Presentation
from pptx.util import Inches as PI, Pt as PP
from pptx.dml.color import RGBColor as PC
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE, XL_LABEL_POSITION, XL_LEGEND_POSITION

BASE=Path(__file__).resolve().parents[3]
OUT=BASE/'outputs/BMS_Submission'; A=OUT/'assets'; OUT.mkdir(exist_ok=True)
FONT='/System/Library/Fonts/Supplemental/Arial.ttf'; BOLD='/System/Library/Fonts/Supplemental/Arial Bold.ttf'
# Original explanatory diagram, distinct from unmodified screenshots.
im=Image.new('RGB',(1800,1000),'#f8f8f4');d=ImageDraw.Draw(im)
def box(x,y,w,h,title,sub,fill='#e8eee2'):
 d.rounded_rectangle((x,y,x+w,y+h),radius=18,fill=fill,outline='#82947a',width=3)
 d.text((x+w/2,y+25),title,fill='#18352c',font=ImageFont.truetype(BOLD,31),anchor='mt')
 for i,line in enumerate(sub):d.text((x+w/2,y+78+i*35),line,fill='#34413a',font=ImageFont.truetype(FONT,25),anchor='mt')
def arrow(x1,y1,x2,y2):
 d.line((x1,y1,x2,y2),fill='#7c8e75',width=5)
 a=math.atan2(y2-y1,x2-x1);d.polygon([(x2,y2),(x2-20*math.cos(a-.5),y2-20*math.sin(a-.5)),(x2-20*math.cos(a+.5),y2-20*math.sin(a+.5))],fill='#7c8e75')
box(520,30,760,150,'BMS browser interface',['Chat • Knowledge • Creative studio'])
box(420,250,960,170,'Local Node.js service',['Session and revision checks • Job coordination','Document retrieval • Model routing'])
arrow(900,180,900,250)
box(60,520,500,180,'Encrypted profile',['Notes and conversations','AES-256-GCM + scrypt'])
box(650,520,500,180,'Text runtime',['Ollama on loopback','Five Qwen models'])
box(1240,520,500,180,'Creative workers',['Python + MLX / PyTorch','Image • Music • Video'])
for x in [310,900,1490]:arrow(900 if x==900 else (610 if x<900 else 1190),420,x,520)
box(520,810,760,140,'Explicit file exports',['Plaintext notes / transcripts • PNG / WAV / MP4'],'#f3e8df')
arrow(1490,700,1280,850);arrow(310,700,520,850)
d.text((900,975),'Local inference is implemented; host network isolation is not enforced.',font=ImageFont.truetype(FONT,26),fill='#536252',anchor='ms')
im.save(A/'architecture.png')

refs=[
('R1','Project implementation and tests','BMS repository: apps/command-center, packages, tests and scripts; version 0.1.7-dev. Evidence dated 23 November 2026.','Local project source'),
('R2','Project verification records','project/evidence/hands-on-test-2026-11-23.json; multi-model-evaluation.json; browser-college-media.json; browser-ltx-video.json; image-preview-timeout-2026-11-23.json.','Local evidence'),
('R3','Ollama','Local model runtime and upstream source.','https://github.com/ollama/ollama'),
('R4','Qwen model families','Official Qwen organisation and model cards; exact installed IDs are recorded in the project model catalogue.','https://huggingface.co/Qwen'),
('R5','Apple MLX','Array framework for Apple silicon used by creative workers.','https://github.com/ml-explore/mlx'),
('R6','MFLUX','Local MLX image-generation implementation.','https://github.com/filipstrand/mflux'),
('R7','MusicGen Small','Meta model card; weights licensed CC-BY-NC-4.0.','https://huggingface.co/facebook/musicgen-small'),
('R8','ModelScope text to video','Model card for text-to-video-ms-1.7b.','https://huggingface.co/damo-vilab/text-to-video-ms-1.7b'),
('R9','LTX Video','Lightricks model card; consult the pinned weight licence.','https://huggingface.co/Lightricks/LTX-Video'),
('R10','pypdf','PDF text-extraction library documentation.','https://pypdf.readthedocs.io/'),
('R11','JECRC University campus','Official institutional page; source of the university logo and campus photograph used here.','https://jecrcuniversity.edu.in/jecrc-university-campus/'),
]

# Report
D=Document();sec=D.sections[0];sec.page_width=Inches(8.2677);sec.page_height=Inches(11.6929)
sec.top_margin=Inches(.75);sec.bottom_margin=Inches(.7);sec.left_margin=Inches(.8);sec.right_margin=Inches(.8)
sec.header_distance=Inches(.3);sec.footer_distance=Inches(.3);sec.different_first_page_header_footer=True
for name,size in [('Normal',11),('Title',34),('Subtitle',17),('Heading 1',18),('Heading 2',12),('Caption',9)]:
 s=D.styles[name];s.font.name='Calibri';s.font.size=Pt(size);s.font.color.rgb=RGBColor(0,0,0)
 s.paragraph_format.space_after=Pt(7);s.paragraph_format.line_spacing=1.12
D.styles['Heading 1'].paragraph_format.space_before=Pt(0)
D.styles['Heading 2'].paragraph_format.space_before=Pt(10)
D.styles['Caption'].font.italic=True
hp=sec.header.paragraphs[0];hp.text='BMS  |  Built in Management System';hp.style='Caption';hp.runs[0].italic=False
fp=sec.footer.paragraphs[0];fp.alignment=WD_ALIGN_PARAGRAPH.RIGHT
r=fp.add_run('JECRC University  •  Semester 7     |     ');r.font.size=Pt(9)
fld=OxmlElement('w:fldSimple');fld.set(qn('w:instr'),'PAGE');fp._p.append(fld)
D.core_properties.title='BMS Built in Management System Project Report';D.core_properties.author='Divyan Choudhary and Nikhil Sharma';D.core_properties.subject='JECRC University Semester 7 Major Project';D.core_properties.keywords='BMS, local AI, document retrieval, creative media'
page_titles=[]
def para(t="",style=None):return D.add_paragraph(t,style)
def heading(t):D.add_heading(t,level=2)
def pg(t):D.add_page_break();page_titles.append(t);D.add_heading(t,level=1)
def picture(file,caption,w=6.6):
 p=D.add_paragraph();p.paragraph_format.space_after=Pt(3);p.add_run().add_picture(str(A/file),width=Inches(w));p.paragraph_format.keep_with_next=True
 p=D.add_paragraph(caption,'Caption');p.paragraph_format.keep_with_next=False
 # Add descriptive alternative text to the embedded drawing.
 for node in D.element.xpath('//wp:docPr')[-1:]:node.set('descr',caption)
def table(headers,rows,widths=None):
 t=D.add_table(rows=1,cols=len(headers));t.autofit=False
 if widths:
  for col,w in zip(t.columns,widths):col.width=Inches(w)
 for i,h in enumerate(headers):t.rows[0].cells[i].text=h
 for row in rows:
  for c,x in zip(t.add_row().cells,row):c.text=str(x)
 for ri,row in enumerate(t.rows):
  for ci,c in enumerate(row.cells):
   if widths:c.width=Inches(widths[ci])
   pr=c._tc.get_or_add_tcPr();b=OxmlElement('w:tcBorders')
   for edge in ['top','left','bottom','right']:
    e=OxmlElement('w:'+edge);e.set(qn('w:val'),'single');e.set(qn('w:sz'),'4');e.set(qn('w:color'),'D9D9D9');b.append(e)
   pr.append(b)
   if ri==0:
    sh=OxmlElement('w:shd');sh.set(qn('w:fill'),'EAEAEA');pr.append(sh)
   for pp in c.paragraphs:
    pp.paragraph_format.space_before=Pt(4);pp.paragraph_format.space_after=Pt(4)
    for r in pp.runs:r.font.size=Pt(10);r.bold=ri==0;r.font.color.rgb=RGBColor(0,0,0)
  cant=OxmlElement('w:cantSplit');row._tr.get_or_add_trPr().append(cant)
 t.rows[0]._tr.get_or_add_trPr().append(OxmlElement('w:tblHeader'))
 para('')
 return t

p=para('');p.paragraph_format.space_after=Pt(18);p.alignment=1;p.add_run().add_picture(str(A/'jecrc-logo-official.png'),width=Inches(2.6))
p=para('BMS','Title');p.alignment=1
p=para('Built in Management System','Subtitle');p.alignment=1
p=para('Major Project Report');p.alignment=1;p.runs[0].bold=True
p=para('A local AI workspace for conversation\ndocument research and creative media');p.alignment=1
para('')
for txt,bold in [('Submitted by',True),('Divyan Choudhary  |  Roll No 23bcon1995',False),('Nikhil Sharma  |  Roll No 23bcon1996',False),('Semester 7',True),('JECRC University',True)]:
 p=para(txt);p.alignment=1;p.runs[0].bold=bold
p=para('');p.alignment=1;p.add_run().add_picture(str(A/'jecrc-campus-courtyard-render.png'),width=Inches(2.2))
p=para('Development prototype 0.1.7  •  November 2026','Caption');p.alignment=1
p=para('Logo and campus photograph from JECRC University [R11].','Caption');p.alignment=1

pg('Abstract')
para('BMS, or Built in Management System, brings local AI conversation, personal document research and creative media generation into one browser-based workspace. It is presented as a Semester 7 major project by Divyan Choudhary and Nikhil Sharma at JECRC University. The project addresses the practical difficulty of using separate model tools while keeping track of prompts, source notes, generated files and model readiness.')
para('The implemented system uses a local Node.js service, an HTML/CSS/JavaScript interface, an Ollama text runtime and Python creative workers. Five Qwen text models support conversation, coding assistance and creative writing. Five creative models generate images, instrumental music and short video clips. The workspace also provides named conversations, text and Markdown notes, PDF and DOCX text extraction, keyword retrieval with source excerpts, encrypted saved profiles, backup and restore, and explicit exports.')
para('Verification combines automated application tests, browser workflows and actual local model inference. The recorded 23 November 2026 test pass includes 74 Node tests, eight launcher tests, seven document-parser tests and 25 short tasks across five text models. All ten installed models produced output. These results establish the demonstrated workflows on the tested Apple M4 Mac with 16 GB memory; they do not establish general model accuracy or compatibility with every computer.')
para('The system remains a development prototype. Two earlier image requests exceeded their test deadline before awake retries passed, and the cause remains unproven. Network isolation, multiple saved profiles, full editing suites and production release qualification are future work. BMS integrates existing models; it does not claim to train foundation models. This report explains the implemented architecture, workflows, engineering changes, measured results and remaining limitations. [R1, R2]')
heading('Keywords')
para('Local artificial intelligence; model orchestration; document retrieval; encrypted profiles; multimodal generation; browser workspace.')
heading('Project identity')
para('BMS is the current project name. Earlier source records use AI_CORE. Legacy storage identifiers and .aicore backup files are retained for compatibility. The name “management system” refers to managing the personal AI workspace, documents, conversations and generated assets; this prototype does not implement a university ERP or financial management system.')

pg('Contents')
contents=[('Abstract',2),('Contents',3),('1 Introduction and objectives',4),('2 Requirements and technology',5),('3 System architecture',6),('4 Data design and workflow',7),('5 Conversation and model selection',8),('6 Knowledge and document research',9),('7 Creative media workspace',10),('8 Installed model portfolio',11),('9 Privacy and recovery',12),('10 Implementation and reliability',13),('11 Testing and verification',14),('12 Performance observations',15),('13 Interface evidence',16),('14 Deployment and demonstration',17),('15 Limitations and future work',18),('16 Conclusion and project contribution',19),('References and asset attribution',20)]
for title,n in contents:
 p=para();p.paragraph_format.space_after=Pt(7);p.add_run(title);p.paragraph_format.tab_stops.add_tab_stop(Inches(6.2),WD_ALIGN_PARAGRAPH.RIGHT);p.add_run('\t'+str(n))
heading('Reading the evidence')
para('Screenshots are direct captures of the actual renamed application using a temporary session and public demonstration content. Model responses and creative outputs in those captures were generated locally. Architecture diagrams are explanatory drawings. Test counts and timing measurements refer to the dated project records, not estimates. No private user profile appears in this report.')

pg('1 Introduction and objectives')
para('Students and individual developers often switch between chat tools, document viewers and media generators. Each tool can expose different model choices, storage behaviour and export formats. This creates a practical coordination problem: the user must remember which model answered a question, where the relevant note is stored, and whether a generated asset has actually been saved.')
para('BMS consolidates these activities into a local workspace. Its main screen leads to Ask AI, Knowledge, Creative studio, Models and runtime, and Privacy and recovery. A visible model selector helps the user choose a suitable text or creative model. Runtime information and feature status make the current capabilities inspectable rather than assuming that installation alone guarantees successful inference.')
heading('Problem statement')
para('Design and implement a usable local application that manages AI conversations, selected documents and generated media, while exposing model identity, storage behaviour and recoverable errors. The application should preserve drafts during routine state updates, prevent stale windows from changing the wrong conversation, and provide evidence that the supported model paths run on the target machine.')
heading('Objectives')
for s in ['Provide a single interface for local chat, coding assistance, creative writing and media generation.','Keep named conversations and notes in an encrypted saved profile, with a clearly labelled temporary alternative.','Extract text from selected documents and show source excerpts alongside document-based answers.','Offer actual preview, basic editing and export of generated media inside the application.','Verify normal and failure paths, then record the demonstrated scope and unresolved limitations.']:para(s,'List Bullet')
heading('Scope and feasibility')
para('The demonstrated scope is a personal workspace on one Apple silicon Mac. BMS uses existing pretrained models, local runtimes and an incremental implementation approach. The local design avoids subscription-based inference in the implemented routes, but still requires hardware, storage, electricity and compliance with individual model licences. The original brief is broader than this verified prototype. [R1, R2]')

pg('2 Requirements and technology')
para('Requirements were separated into user-facing functions and implementation constraints. The practical acceptance criterion is observable behaviour: the user must be able to complete a workflow, receive the expected result and recover from a rejected or interrupted action. A visible feature entry alone is insufficient evidence.')
table(['Requirement','Implemented behaviour'],[
('Conversation management','New, switch, rename and delete up to 20 conversations; preserve per-tab drafts.'),('Knowledge management','Create and edit notes; import TXT, Markdown, PDF and DOCX text; search and retrieve excerpts.'),('Creative generation','Select tested image, music and video models; preview, edit, undo and export results.'),('Profile and recovery','One encrypted saved profile, temporary guest session, lock, backup and restore.'),('Failure handling','Stale revisions rejected, reads can reconnect, cancellation supported, errors visible.')],[1.65,4.95])
heading('Technology stack')
table(['Layer','Implementation'],[('Interface','HTML, CSS and JavaScript; responsive browser layout'),('Application service','Node.js built-in HTTP, filesystem and cryptography modules'),('Text inference','Ollama with five pinned Qwen model variants [R3, R4]'),('Creative inference','Python workers with MLX/MFLUX and PyTorch-based libraries [R5–R9]'),('Documents','Local PDF parser and DOCX text extraction; no full document editor'),('Native wrapper','Experimental Swift AppKit and WebKit launcher')],[1.65,4.95])
para('The tested host is a MacBook Air with Apple M4, ARM64 architecture and 16 GB unified memory. The browser launcher requires host Node.js 22 or newer, Python and the installed local model runtimes. A signed, self-contained cross-platform package has not been demonstrated. [R1]')

pg('3 System architecture')
para('The browser sends authenticated requests to a local Node.js service. The service owns profile state, validates changes, coordinates inference and routes text or creative requests. Heavy generation is serialized so competing models do not run simultaneously through the application. [R1]')
picture('architecture.png','Figure 1  Implemented BMS architecture and principal data paths',6.6)
heading('Component responsibilities')
para('The interface presents model choices, conversations, notes and media controls. The service checks session state and revision information before accepting writes. The text route retrieves relevant note excerpts and sends bounded context to the dedicated Ollama runtime. The creative route calls Python workers with an installed model and a verified preset.')
para('The vault stores profile data as an encrypted envelope. Media previews and undo history remain in memory until lock or replacement. Export is an explicit action that creates an ordinary unencrypted file. Local inference is a routing property of BMS; it is not an operating-system network sandbox. The host network remains available.')

pg('4 Data design and workflow')
para('BMS uses a small profile representation rather than a relational database. Profile data contains the profile label, selected text model, notes, current messages, optional conversation archives and a bounded event history. The encrypted envelope stores the version, key-derivation label, salt, nonce, authentication tag and ciphertext. [R1]')
table(['Entity','Main data','Operational constraint'],[
('Profile','Label, documents, messages, event history','One saved profile in the demonstrated UI'),('Document','ID, name, plain text','Up to 30 documents; 200,000 characters each'),('Conversation','ID, title, messages and source snapshots','20 chats; 200 messages per chat; 1,000 combined'),('Media preview','Kind, MIME type, data, model and preset','Session memory; export required to retain'),('Saved envelope','Version, salt, nonce, tag, ciphertext','Validated before save or restore')],[1.25,2.65,2.7])
heading('Document question workflow')
para('The user selects a document, and the service validates its type and size. PDF and DOCX extraction runs locally. Only the extracted text and a derived note name enter the profile. When the user submits a question, the retriever scores note segments using matched question terms and selects up to three excerpts. The model receives those excerpts with numbered source labels and a bounded conversation context.')
para('The saved assistant message includes its text, model identity and the retrieved source snapshots. This lets an export preserve the original references even if the surrounding UI later changes. Source numbers are local to an answer; they should not be interpreted as independently verified facts.')
heading('State consistency')
para('Revision checks distinguish the current conversation and library state from a stale browser window. A conflicting write is rejected rather than silently applied to another chat. Editing or deleting a note currently clears all conversations so archived source excerpts do not retain the old note text; the UI warns about this conservative policy. Previous backups and exported files are not rewritten.')

pg('5 Conversation and model selection')
para('Ask AI supports ordinary questions, explanations, coding assistance and creative writing. The top-right selector identifies the active model, and each assistant message carries the model name. Coding output is rendered as text with copy controls; BMS does not execute generated code. Conversation switching retains separate histories and per-tab drafts. [R1]')
picture('03-chat.png','Figure 2  Real local Qwen answer with a citation to the imported BMS overview',6.6)
para('The screenshot records a live answer generated from a synthetic project note containing the team names and project scope. It is not a manually composed chat mockup. The actual wording can vary because model output is probabilistic. Numbered citations make the supplied reference visible, but the user still needs to check that the cited excerpt supports the claim.')

pg('6 Knowledge and document research')
para('The Knowledge workspace provides text and Markdown note creation, editing and search. It also accepts PDF and DOCX files for plain-text extraction. This is a research aid rather than a full word processor: formatting, embedded images, attachments and original files are not retained. Scanned pages need an OCR capability that is not implemented in this version. [R1, R10]')
picture('02-knowledge.png','Figure 3  BMS Knowledge workspace after importing the public project overview',6.6)
para('The parser enforces limits, including a 5 MB input limit for PDF/DOCX, up to 100 PDF pages and 200,000 extracted characters. Empty, encrypted or unsupported inputs fail explicitly. Search checks names and content. Retrieval uses local keyword matching over text segments, not a vector database or learned semantic index. This lightweight method is easy to inspect but can miss relevant passages expressed with different wording.')

pg('7 Creative media workspace')
para('Creative studio routes prompts to installed image, music or video models. The user chooses a model, a tested quality or length preset and an optional seed. The app displays the actual result and provides export controls. Images support rotate, flip and square crop; audio and video support trimming; audio also supports normalization. A bounded undo history enables reversal of recent edits. [R1]')
picture('06-image.png','Figure 4  Actual FLUX image preview inside BMS after local generation',6.6)
para('Media previews are transient and are not included in encrypted profile backups. PNG, WAV and MP4 exports are ordinary files that survive locking. A generation job can be cancelled, and conflicting operations are rejected while a job is active. Seeded runs improve repeatability within a fixed setup, but they do not guarantee identical output across engines, versions or devices.')

pg('8 Installed model portfolio')
para('The project integrates ten installed models. The application supplies routing, profiles, retrieval, previews and controls; the pretrained model weights come from their respective upstream teams. Exact IDs, digests, pinned revisions and local readiness records are maintained in the repository. [R1, R3–R9]')
table(['Model','Primary use','Licence category'],[
('Qwen3 4B Instruct 2507','Everyday conversation','Apache 2.0'),('Qwen2.5 Coder 7B','Code explanation and drafting','Apache 2.0'),('Qwen2.5 7B Instruct','Stories, poetry and writing','Apache 2.0'),('Qwen2.5 Coder 1.5B','Smaller coding assistant','Apache 2.0'),('Qwen3.5 4B','Additional conversation option','Apache 2.0'),('FLUX.2 Klein 4B','Image generation','Apache 2.0'),('Z-Image Turbo','Image generation','Apache 2.0'),('MusicGen Small','Instrumental music','CC-BY-NC-4.0'),('ModelScope 1.7B','Short video previews','CC-BY-NC-4.0'),('LTX Video 2B distilled','Longer short-video clips','LTXV Open Weights 0.X')],[2.35,2.2,2.05])
heading('Preset support')
para('The catalogue includes FLUX image presets at 384, 512 and 1024 pixels; Z-Image at 512 and 1024 pixels; MusicGen at approximately 5 and 15 seconds; ModelScope at approximately 2 seconds; and LTX presets for approximately 4 and 8 seconds, including a more detailed four-second option. Availability depends on installed files and successful preset checks. The latest full-model pass regenerated fast or short presets; longer presets have separate earlier evidence.')
heading('Responsible use of upstream models')
para('Free local access does not mean unrestricted redistribution or commercial use. MusicGen and ModelScope weights have noncommercial terms, and LTX uses its own weight licence. The pinned licence inventory must be reviewed before distributing models or changing the project use. BMS does not claim ownership of the foundation models or the university branding.')

pg('9 Privacy and recovery')
para('Saved profile contents are encrypted using AES-256-GCM. A 32-byte key is derived from the passphrase using scrypt with N=32768, r=8 and p=1. Each encrypted write uses a fresh nonce and an authentication tag. The saved envelope validates its format before decryption. These are implemented properties; independent security review remains outstanding. [R1]')
picture('05-privacy.png','Figure 5  Actual Privacy and recovery screen with visible limitations',6.6)
para('Temporary sessions hold notes and conversations in memory and discard them on lock or stop. Saved profiles support encrypted backup and restore. There is no password reset or recovery key, so a lost passphrase can make data unrecoverable. Exports and clipboard copies are outside the encrypted backup boundary. Plaintext is visible to the app while unlocked, and BMS does not protect against a compromised host or guarantee complete memory erasure.')

pg('10 Implementation and reliability')
para('The development work addressed application behaviour in addition to model installation. A model being present on disk does not prove that its frontend route, output preview or cancellation path works. The project therefore records reproductions and dated verification for changes to state management, launcher behaviour and media workers. [R1, R2]')
heading('Refresh and draft preservation')
para('A delayed background read could previously hide a newly completed answer until another poll. Refresh calls now queue and await a fresh state read. The regression test delays a stale response and verifies that the completed answer appears while the next unsent draft remains intact.')
heading('Conversation and connection recovery')
para('Conversation revisions reject stale sends, renames and exports. Read requests have deadlines and actionable reconnection messages. If a mutation finishes but its response is lost, the client re-reads state instead of automatically submitting the action again. The recovery test verifies that the answer is recovered without a second inference.')
heading('Launcher and process ownership')
para('An advisory lock serializes launcher starts and stops. Concurrent test launches reuse one service rather than spawning several competing services. Startup checks validate prerequisites, and timeout cleanup terminates only the launcher-owned child process. Private loopback checks bypass configured proxies, keeping the local session credential out of a proxy request.')
heading('LTX memory handling')
para('Early video tests ran into memory pressure while loading the text encoder or decoding the whole video. The implementation now streams encoder layers and evaluates decoder operations in bounded temporal chunks with neighbouring context. Numerical tests compare the adapted operations with reference behaviour. The successful longer-video run is evidence for that tested configuration, not a hard memory guarantee.')
heading('Usability during locking')
para('The most recent hands-on check found that disabled controls could be mistaken for a broken app. BMS now shows a clear Open workspace action and a Workspace locked status. This makes the required action visible when no session is open.')

pg('11 Testing and verification')
para('Verification used synthetic test content and isolated profiles. Application tests exercise state changes and failure handling; browser suites exercise user workflows; inference evaluations call real local models. These layers answer different questions and are reported separately. The figures below come from the 23 November test record. [R2]')
table(['Test group','Recorded result','What it establishes'],[
('Node application suite','74 passed','Vault, API, routing, exports, state and failure paths'),('Python launcher suite','8 passed','Launch reuse, validation and owned-process cleanup'),('Document parser suite','7 passed','Supported extraction and rejected document cases'),('JavaScript syntax','42 files passed','Syntax validity for the recorded source set'),('Five text models','25 of 25 short cases','Citations, arithmetic, code, plan and poetry fixtures'),('Five creative models','All produced output','Real local generation and in-app result paths'),('Browser workflows','Recorded suites passed','Typing, chats, imports, recovery, edits and exports')],[1.7,1.45,3.45])
heading('Representative acceptance cases')
para('A typed arithmetic question returned 42 in the visible app, and another draft could be entered afterward. PDF/DOCX imports were searched and used in a cited response. Saved-profile tests exercised incorrect passphrases, successful unlock, byte-identical encrypted backup and restore into an independent empty directory. Media tests exercised generation, native playback, cancellation, edit/undo, exact export and clearing on lock.')
heading('Failure evidence retained')
para('Two initial FLUX UI waits exceeded a 180-second deadline. An instrumented retry confirmed that a request arrived but the response did not arrive within the test deadline. A direct worker retry and a full browser retry passed while kept awake. Sleep events occurred during the testing window, but the exact cause is unproven. These failures remain in the evidence record instead of being removed by later passes.')
para('The combined Node, launcher and parser total is 89 automated tests. Browser workflows and model cases are additional checks, not part of that total. Passing a small fixture suite does not establish general factual correctness, accessibility conformance or production security.')

pg('12 Performance observations')
para('Performance was measured on the development MacBook Air with Apple M4 and 16 GB memory. The following are individual observed generation times, not averages from a controlled benchmark. The creative tasks use different models, resolutions and output durations, so the table should not be used to rank model efficiency directly. [R2]')
table(['Model and mode','Output','Observed time'],[
('FLUX direct worker retry','512 × 512 image','21.6 s'),('Z-Image browser fast','512 × 512 image','27.3 s'),('MusicGen browser short','5.06 s audio','20.8 s'),('ModelScope browser short','2.125 s video','73.6 s'),('LTX browser fast','4.04 s video at 512 × 320','67.5 s')],[2.25,2.7,1.65])
heading('Longer video evidence')
para('Separate 18 November tests recorded an approximately eight-second LTX clip at 512 × 320 in 156.45 seconds, and a detailed four-second clip at 768 × 480 in 218.34 seconds. These older measurements use different presets and are not fresh results from the 23 November short-preset pass. Prompt fidelity remains variable.')
heading('Practical interpretation')
para('Text and short creative tasks are feasible for a supervised demonstration on the tested machine. Creative generation is not instantaneous: model loading, memory pressure, resolution and clip length can dominate the waiting time. One active generation at a time reduces competition within BMS but does not control other applications running on the host.')
para('For a presentation, use the verified fast presets, keep the Mac connected to power with its lid open, and export media before locking or reloading. Keep pre-generated examples available as clearly labelled results if live generation takes longer than the presentation slot. The application should continue to show the real busy or error state rather than substitute an invented result.')

pg('13 Interface evidence')
para('The main workspace provides direct navigation between conversations, knowledge, creative tools and system information. These screenshots were captured from the running BMS interface with public demonstration content and actual local inference. They are not reconstructed wireframes.')
picture('01-overview.png','Figure 6  Actual BMS overview with the model selector and module navigation',6.6)
heading('Screenshot provenance')
para('Seven original captures accompany the submission: Overview, Knowledge, cited Chat, Models and runtime, Privacy and recovery, generated Image, and generated Video. The file assets/screenshots.json records the capture method and descriptions. The screenshots use a temporary guest profile, avoiding exposure of private user data. Images in the presentation retain the original application content; explanatory labels sit outside the screenshots.')

pg('14 Deployment and demonstration')
para('The supported demonstration path uses the browser launcher on the tested Mac. Open Start BMS.command from the project directory, then choose a temporary session or unlock a saved profile. Check BMS.command reports service and model readiness. Stop BMS.command stops the owned local service. Legacy AI_CORE shortcuts remain available for compatibility.')
table(['Step','Demonstration action','Expected observation'],[
('1','Open the overview and model selector','BMS branding and available model choices'),('2','Start a chat and ask a short question','A real answer with the model label'),('3','Import the public project overview','Note listed in Knowledge'),('4','Ask a question about the imported note','Answer with a source excerpt and citation'),('5','Generate a fast image or show an exported result','Visible real media and export controls'),('6','Show a short generated video','Native playback, trim and undo controls'),('7','Explain storage and recovery','Guest versus saved profile; export boundary')],[.45,3.15,3.0])
heading('Preparation and recovery')
para('Allow time for cold model loading. Keep the Mac awake and close memory-heavy applications. If a window has an expired session or an old port, use the launcher to open the current session. Avoid starting another heavy task while generation is active. Export temporary media before lock or reload; guest conversations are discarded on lock.')
heading('Deployment boundary')
para('The renamed experimental native bundle is BMS Experimental.app. It has an ad-hoc development signature, not a production signing or notarization claim. Host prerequisites and model files remain separate. No external SSD deployment, Windows/Linux release or clean-machine installation is claimed by this report. The existing internal project directory and storage identifiers were preserved during the rename.')

pg('15 Limitations and future work')
para('The project demonstrates an integrated local workspace, but several limitations affect usability, output quality and deployment. They define the next engineering work rather than being hidden behind the feature list. [R1, R2]')
table(['Current limitation','Proposed next step'],[
('Intermittent image request timeouts','Instrument awake/sleep transitions and longer sessions; reproduce the retained failure.'),('Keyword retrieval may miss paraphrases','Evaluate semantic retrieval on a labelled document-question set.'),('Generated answers may be wrong','Broaden multi-turn, citation, coding and multilingual evaluation.'),('One saved profile in the UI','Add isolated profile selection with migration and cancellation tests.'),('Basic creative editing only','Add richer editing under separate acceptance tests and memory budgets.'),('Scanned PDF text unavailable','Add local OCR with documented accuracy and resource limits.'),('Host network remains unrestricted','Design and verify an explicit isolation mechanism before making offline guarantees.'),('Experimental distribution','Complete independent review, signing, notices and clean-host/platform testing.')],[2.4,4.2])
heading('Scope still outside the prototype')
para('Separate browser and email workspaces, full office editors, terminal execution, visual workflow automation and the broader lab modules from the original brief are not implemented as finished product features. The roadmap must not be represented as a list of completed capabilities.')
heading('Evaluation limitations')
para('The report uses a small set of synthetic tests and a single development host. No controlled user study, general accuracy score or comparison against commercial systems was conducted. Successful generation does not guarantee that an image or video follows every detail of a prompt. Model licences and upstream versions also need review when the application is redistributed or updated.')

pg('16 Conclusion and project contribution')
para('BMS demonstrates that a personal AI workspace can combine local conversation, document research and creative generation behind a consistent interface. The implemented contribution is the application around the models: model selection and readiness, conversation organisation, document handling, encrypted profile persistence, recoverable state changes, media preview/edit/export and evidence-based verification.')
para('The tested prototype produced output from five text and five creative models. The recorded application, launcher and parser suites passed 89 automated tests, and the text suite passed 25 short cases. Browser tests and direct use confirmed typing, source-based answers, media preview and recovery workflows. The report also retains the earlier image timeouts and distinguishes successfully tested behaviour from unfinished roadmap items.')
para('For a college demonstration, the strongest outcome is a working end-to-end sequence: open BMS, select a model, import a note, obtain a cited answer, generate media and export the result. This sequence makes the integration work visible and lets an examiner inspect model identity, source material and storage behaviour. A finished production release requires additional work on reliability, isolation, independent review and deployment.')
heading('Team and academic context')
para('Submitted by Divyan Choudhary, Roll No 23bcon1995, and Nikhil Sharma, Roll No 23bcon1996, Semester 7, JECRC University.')
heading('Acknowledgement of external components')
para('The project builds on pretrained models and open-source runtimes maintained by their respective authors. Their contribution is acknowledged through the model catalogue, licence inventory and references. The university logo and campus photograph identify the academic institution and remain the property of their respective owners. No institutional certification or approval is implied by the artwork.')
heading('Submission contents')
para('The submission includes this report, an editable presentation with speaker notes, original application screenshots and an asset-source record. The technical repository retains scripts and dated evidence for reproducibility. Existing legacy records are preserved so the BMS name change does not erase earlier verification history.')

pg('References and asset attribution')
for key,title,desc,url in refs:
 p=para();p.paragraph_format.space_after=Pt(7);r=p.add_run(f'[{key}] {title}. ');r.bold=True;p.add_run(desc+' '+url)
 for r in p.runs:r.font.size=Pt(9)
heading('Institutional artwork')
para('Official logo: jecrcuniversity.edu.in/wp-content/uploads/2020/02/logo-2.svg. Campus photo: jecrcuniversity.edu.in/wp-content/uploads/2023/01/9841.webp. Retrieved 23 November 2026 from the official campus page. Artwork is used for identification in this academic submission; it is not a project-created logo or photograph.','Caption')
heading('Evidence and screenshot files')
para('The repository contains exact installed model revisions, licence labels and test records. The submission assets folder contains unmodified screenshots and screenshots.json. Record dates distinguish fresh fast-preset checks from earlier longer-preset measurements. Online references identify upstream components; the performance numbers and implemented behaviour are supported by the local project evidence.','Caption')
for style in D.styles:
 for border in style.element.xpath('./w:pPr/w:pBdr'):
  border.getparent().remove(border)
D.save(OUT/'BMS_Project_Report.docx')

# Editable slide deck
P=Presentation();P.slide_width=PI(13.333);P.slide_height=PI(7.5)
P.core_properties.title='BMS — Built in Management System';P.core_properties.author='Divyan Choudhary and Nikhil Sharma';P.core_properties.subject='JECRC University Semester 7 Major Project'
C={'bg':'F7F7F2','ink':'18352C','muted':'536252','green':'DDE7D3','accent':'B22332','line':'CCD5C7','white':'FFFFFF','dark':'132C25'}
def rgb(h):return PC.from_string(C.get(h,h))
def rect(s,x,y,w,h,fill,line=None,radius=False):
 z=s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE if radius else MSO_SHAPE.RECTANGLE,PI(x),PI(y),PI(w),PI(h));z.fill.solid();z.fill.fore_color.rgb=rgb(fill);z.line.fill.background() if not line else None
 if line:z.line.color.rgb=rgb(line)
 return z
def tx(s,text,x,y,w,h,size=20,color='ink',bold=False,align=None):
 sh=s.shapes.add_textbox(PI(x),PI(y),PI(w),PI(h));tf=sh.text_frame;tf.clear();tf.word_wrap=True;tf.margin_left=0;tf.margin_right=0;tf.margin_top=0;tf.margin_bottom=0
 for i,line in enumerate(text.split('\n')):
  p=tf.paragraphs[0] if i==0 else tf.add_paragraph();p.text=line;p.font.name='Arial';p.font.size=PP(size);p.font.bold=bold;p.font.color.rgb=rgb(color);p.space_after=PP(8)
  if align is not None:p.alignment=align
 return sh
def img(s,name,x,y,w,h=None):
 file=A/name
 if h is None:s.shapes.add_picture(str(file),PI(x),PI(y),width=PI(w));return
 iw,ih=Image.open(file).size;scale=min(w/iw,h/ih);nw,nh=iw*scale,ih*scale;s.shapes.add_picture(str(file),PI(x+(w-nw)/2),PI(y+(h-nh)/2),PI(nw),PI(nh))
def new(title,kicker='BMS / MAJOR PROJECT',dark=False):
 s=P.slides.add_slide(P.slide_layouts[6]);s.background.fill.solid();s.background.fill.fore_color.rgb=rgb('dark' if dark else 'bg')
 col='white' if dark else 'ink';tx(s,kicker,.55,.28,11,.3,11,'green' if dark else 'muted',True);tx(s,title,.55,.78,12.1,.65,30,col,True)
 rect(s,.55,1.5,.65,.045,'accent');tx(s,'JECRC UNIVERSITY  •  SEMESTER 7',.55,7.12,8,.2,9,'green' if dark else 'muted');tx(s,f'{len(P.slides):02d}',12,7.08,.75,.25,11,'green' if dark else 'muted',align=PP_ALIGN.RIGHT)
 return s
def notes(s,t):s.notes_slide.notes_text_frame.text=t
def card(s,x,y,w,h,label,body):
 rect(s,x,y,w,h,'white','line',True);tx(s,label,x+.22,y+.22,w-.44,.55,22,bold=True);tx(s,body,x+.22,y+1,w-.44,h-1.15,18,'muted')
def bullets(s,items,x,y,w,size=21,gap=.9):
 for i,t in enumerate(items):tx(s,'•',x,y+i*gap,.25,.3,size,'accent',True);tx(s,t,x+.38,y+i*gap,w-.38,gap-.12,size)
def screen(title,file,items,caption,note):
 s=new(title,'BMS / REAL APPLICATION');img(s,file,.55,1.73,8.0,5.25);bullets(s,items,8.95,2.0,3.7,19,1.1);tx(s,caption,8.95,6.4,3.7,.45,10,'muted');notes(s,note);return s

s=new('','BMS / BUILT IN MANAGEMENT SYSTEM',True)
rect(s,.55,.76,2.5,1.18,'white',radius=True);img(s,'jecrc-logo-official.png',.7,.84,2.2,1.0)
tx(s,'BMS',.55,2.17,5.2,1.15,78,'white',True);tx(s,'Built in\nManagement System',.55,3.35,5.3,1.4,31,'white',True)
tx(s,'A local AI workspace',.55,4.85,5.1,.5,23,'green')
tx(s,'Divyan Choudhary  •  23bcon1995\nNikhil Sharma  •  23bcon1996',.55,5.66,5.7,.9,19,'white')
img(s,'01-overview.png',6.35,1.6,6.45,4.7);tx(s,'Semester 7  |  JECRC University',6.45,6.43,6,.4,17,'green')
notes(s,'Introduce the project as BMS, Built in Management System. Explain that it is a local AI workspace for conversations, selected documents and creative media. Introduce Divyan Choudhary and Nikhil Sharma with the supplied roll numbers. The application screenshot is real. The university logo comes from its official website; it is not an institutional approval badge.')

s=new('Why build one local workspace?')
card(s,.55,1.9,3.85,3.65,'Scattered tools','Chat, notes and media tasks can require separate applications and repeated context.')
card(s,4.73,1.9,3.85,3.65,'Unclear model choice','Users need to know which model is active and whether it can run on their machine.')
card(s,8.91,1.9,3.85,3.65,'Unclear saved state','Drafts, temporary previews, encrypted profiles and exports behave differently.')
tx(s,'BMS brings these tasks together with visible model and storage controls.',.65,6.0,12, .65,25,bold=True)
notes(s,'Frame this as the problem the project addresses, not as a measured user-survey result. BMS consolidates local workflows and makes model identity and storage state visible. The management scope is the personal AI workspace, not a university ERP.')

s=new('Objectives and demonstrated scope')
bullets(s,['Talk, write and draft code with selectable local models.','Import notes and ask questions with visible source excerpts.','Generate images, music and short video clips in the app.','Organise conversations and recover saved profile data.'],.65,2,8.1,23,1.05)
img(s,'jecrc-campus-courtyard-render.png',9.3,2,3.25,2.85);tx(s,'JECRC University\nSemester 7 major project',9.3,5.05,3.3,.8,18,bold=True)
tx(s,'Campus photograph: official JECRC website [R11].',9.3,6.15,3.3,.4,10,'muted')
notes(s,'State the four objectives and identify the tested target as an Apple M4 Mac with 16 GB memory. Avoid describing all roadmap items as finished. The original brief includes additional workspaces that are outside this demonstrated build.')

s=new('One interface, three main workflows')
card(s,.55,2,3.85,3.9,'Ask AI','Named conversations\nCoding and creative writing\nModel-labelled answers')
card(s,4.73,2,3.85,3.9,'Knowledge','Notes and file imports\nLocal keyword retrieval\nSource excerpts and exports')
card(s,8.91,2,3.85,3.9,'Creative studio','Image, music and video\nPresets and cancellation\nPreview, basic edits and export')
tx(s,'Shared services: profile storage • model readiness • recovery • revision checks',.65,6.35,12,.45,19,'muted')
notes(s,'Explain the implemented modules. Ask AI generates text. Knowledge supplies selected document context. Creative studio generates media through separate workers. All modules share local application state, authentication and model readiness. The separate browser, email and terminal modules remain future work.')

s=new('How the system is connected','BMS / ARCHITECTURE')
img(s,'architecture.png',.6,1.72,9.4,5.15);tx(s,'Runs locally',10.3,2.0,2.5,.4,23,bold=True)
bullets(s,['Browser interface','Node.js service','Ollama text runtime','Python media workers'],10.3,2.75,2.5,17,.75)
notes(s,'Trace a request from browser to the authenticated local Node.js service. Text goes to Ollama on loopback with retrieved excerpts. Creative requests go to Python workers. Saved notes and conversations use an encrypted envelope, while explicit exports are unencrypted. Local routing does not enforce host network isolation. Source: project implementation [R1].')

screen('Conversation with a visible source','03-chat.png',['Real Qwen answer','Model named on every reply','Named chats and retained drafts','Copy and transcript export'],'Captured from BMS with a public demo note.','Read the answer briefly. The question is answered from the imported overview and includes a numbered citation. The answer was generated by the local model during screenshot capture. Explain that citations expose context but are not a guarantee of factual correctness. Generated code is never executed by BMS.')
screen('Bring documents into the conversation','02-knowledge.png',['TXT and Markdown notes','PDF and DOCX text extraction','Search names and content','Up to three retrieved excerpts'],'Actual imported project note; no private documents.','Explain selected-file imports. PDF and DOCX produce plain text only; images and original formatting are not retained. The retriever uses keyword matching across local text segments, not a vector database. Scanned PDFs require OCR, which is not implemented. The test fixture is a public project overview.')
screen('Generate and edit images inside BMS','06-image.png',['Actual FLUX generation','Quality preset and seed','Rotate, flip, crop and undo','Export a PNG file'],'Real output from the prompt shown in the app.','Point to the actual locally generated image. The app supports FLUX and Z-Image, using installed and tested presets. The preview is session-only, so export before lock or reload. This screenshot is not a design mockup. Model quality varies with the prompt and seed.')
screen('Preview short generated videos','07-video.png',['Actual LTX video output','Native playback in the app','Trim and undo','Export an MP4 file'],'Still frame of real local video generation.','Explain that the screenshot is a still of an actual generated video, not an embedded playable clip in this slide. Demonstrate playback live if time allows. LTX has verified four- and eight-second presets; ModelScope provides a shorter classic preview. These are short clips, not long-form film generation.')

s=new('Ten installed models with distinct roles','BMS / MODEL PORTFOLIO')
card(s,.55,1.9,5.9,4.65,'Five text models','Qwen3 4B Instruct\nQwen2.5 Coder 7B\nQwen2.5 7B Instruct\nQwen2.5 Coder 1.5B\nQwen3.5 4B')
card(s,6.8,1.9,5.95,4.65,'Five creative models','FLUX.2 Klein 4B — image\nZ-Image Turbo — image\nMusicGen Small — music\nModelScope 1.7B — video\nLTX Video 2B — video')
notes(s,'All ten installed models produced output in the recorded 23 November test pass. The application integrates upstream pretrained models; the team does not claim to have trained these foundation models. MusicGen and ModelScope weights have noncommercial terms; LTX uses its own weight licence. Exact IDs, hashes and licences are in the project catalogue [R1, R3–R9].')

s=new('Make storage behaviour visible','BMS / PRIVACY AND RECOVERY')
card(s,.55,2,3.85,3.75,'Saved profile','AES-256-GCM encryption\nscrypt-derived key\nEncrypted backup and restore')
card(s,4.73,2,3.85,3.75,'Temporary session','Notes and chats in memory\nDiscarded on lock or stop\nNo saved encrypted vault')
card(s,8.91,2,3.85,3.75,'Explicit export','PNG, WAV and MP4\nNotes and transcripts\nUnencrypted files on disk')
tx(s,'No network sandbox or independent security audit is claimed.',.65,6.2,12,.5,22,'accent',True)
notes(s,'Distinguish saved profile encryption from guest mode and exported files. The user supplies a passphrase and there is no password reset or recovery key. Plaintext exists in memory while unlocked. A compromised host can observe it. Show the Privacy and recovery screen during the live demonstration if asked. Sources: implementation and tests [R1, R2].')

s=new('Engineering work behind the interface','BMS / RELIABILITY')
for x,y,label,body in [(.55,1.9,'Preserve the next draft','Queued refresh reads prevent an older poll from hiding a completed answer.'),(6.8,1.9,'Reject stale changes','Conversation revisions stop old tabs from writing into the wrong chat.'),(.55,4.25,'Recover without duplicate jobs','After response loss, read state instead of automatically resending a mutation.'),(6.8,4.25,'Bound heavy work','Serialize generation; support cancellation and adapted video memory handling.')]:card(s,x,y,5.95,2.05,label,body)
notes(s,'These are specific engineering contributions supported by regression tests. Describe the stale-poll bug and response-loss recovery as examples. The launcher also serializes concurrent starts. LTX required streamed text-encoder loading and chunked decoding after initial memory failures. Explain that smaller memory operations do not create a whole-process hard memory limit.')

s=new('What the verification actually showed','BMS / TEST RESULTS')
for x,num,label in [(.65,'89','automated tests'),(4.9,'25/25','short text-model cases'),(9.15,'10','models produced output')]:
 tx(s,num,x,2.1,3.5,1.05,60,bold=True);tx(s,label,x,3.25,3.5,.6,21,'muted')
bullets(s,['74 Node + 8 launcher + 7 document-parser tests','Browser checks for typing, imports, citations, recovery and exports','Real generation, playback, cancellation and editing workflows'],.7,4.4,11.8,21,.72)
tx(s,'Evidence: recorded 23 November 2026 test pass. These are bounded checks, not an accuracy guarantee.',.7,6.65,12,.3,11,'muted')
notes(s,'Keep the counts separate: 89 is the sum of Node, launcher and parser tests. The 25 text cases and browser suites are additional. Tests use synthetic data and isolated profiles. All models produced outputs, but no claim is made that every output is correct or every feature from the original brief is complete. Source: project evidence [R2].')

s=new('Observed generation times on this Mac','BMS / PERFORMANCE')
cd=CategoryChartData();cd.categories=['Z-Image · 512 px','MusicGen · 5 s audio','ModelScope · 2 s video','LTX · 4 s video'];cd.add_series('Generation seconds',[27.3,20.8,73.6,67.5])
chart=s.shapes.add_chart(XL_CHART_TYPE.BAR_CLUSTERED,PI(.65),PI(1.9),PI(8.1),PI(4.65),cd).chart
chart.font.name='Arial';chart.has_legend=False;chart.category_axis.tick_labels.font.size=PP(15);chart.value_axis.tick_labels.font.size=PP(12);chart.value_axis.minimum_scale=0;chart.value_axis.maximum_scale=90;chart.value_axis.has_title=True;chart.value_axis.axis_title.text_frame.text='Generation time in seconds';chart.value_axis.axis_title.text_frame.paragraphs[0].font.size=PP(13)
plot=chart.plots[0];plot.has_data_labels=True;plot.data_labels.position=XL_LABEL_POSITION.OUTSIDE_END;plot.data_labels.font.size=PP(14);plot.series[0].format.fill.solid();plot.series[0].format.fill.fore_color.rgb=rgb('ink');plot.series[0].format.line.fill.background()
tx(s,'Apple M4\n16 GB memory',9.3,2.0,3.1,1,25,bold=True)
tx(s,'Single observed runs\nDifferent output tasks\nFast or short presets\nNot a model ranking',9.3,3.65,3.25,2,20,'muted')
tx(s,'Source: browser-college-media.json and browser-ltx-video.json, 23 November 2026.',.7,6.7,12,.25,11,'muted')
notes(s,'Read the chart as waiting times for the demonstrated tasks, not a fair speed comparison between models. Z-Image generated a 512-pixel image in 27.3 seconds; MusicGen generated 5.06 seconds of audio in 20.8 seconds; ModelScope took 73.6 seconds and LTX 67.5 seconds for their clips. Each is one observed run. Larger and longer presets are slower. Earlier eight-second LTX evidence is separate.')

s=new('A practical five-minute demonstration','BMS / LIVE WALKTHROUGH')
steps=[('01','Open BMS','Show the model selector and readiness.'),('02','Ask a question','Use a short question and name the model.'),('03','Import a note','Ask a source-based question with a citation.'),('04','Show creative media','Generate a fast image; play an existing real video.'),('05','Export and explain','Distinguish saved profiles, guests and exports.')]
for i,(n,t,b) in enumerate(steps):
 y=1.83+i*.91;rect(s,.65,y,.55,.55,'ink',radius=True);tx(s,n,.75,y+.08,.4,.4,19,'white',True);tx(s,t,1.5,y,3.4,.4,23,bold=True);tx(s,b,5.0,y+.06,7.2,.5,20,'muted')
notes(s,'Prepare the machine before presenting: connect power, keep the lid open, run Check BMS.command and close memory-heavy apps. Use a temporary session for harmless demo data. Pre-generated media must be labelled as earlier output, never presented as a fresh live result. Start generation only if there is enough time. The current report and slides provide a backup if live inference is slow.')

s=new('Limitations and the next development work','BMS / HONEST SCOPE')
card(s,.55,1.9,5.95,4.9,'Known limitations','Two earlier image requests timed out.\nModel answers and prompt fidelity vary.\nOne saved profile; basic editing only.\nTested on one development Mac.')
card(s,6.8,1.9,5.95,4.9,'Next priorities','Reproduce timeouts across sleep states.\nBroaden long-session and quality tests.\nAdd isolated profiles and richer editors.\nReview, sign and test clean-host releases.')
notes(s,'The two FLUX UI waits exceeded 180 seconds. Direct-worker and full-browser retries passed while kept awake, but the causal role of sleep is unproven. Do not claim the issue is fully fixed. The original roadmap also includes browser/email, automation and other modules that are not finished. Network isolation and production security review are outstanding.')

s=new('The project contribution','BMS / CONCLUSION',True)
tx(s,'A working local workflow\naround existing AI models',.65,2.05,11.9,1.6,40,'white',True)
bullets(s,[],.65,4,10)
tx(s,'Conversation organisation   •   Document context\nModel orchestration   •   Media preview and export\nEncrypted profiles   •   Tested recovery paths',.65,4.15,11.8,1.8,25,'green')
notes(s,'Conclude with the contribution: a coherent workspace and tested integration around existing pretrained models. The project demonstrates local inference, retrieval, storage and creative workflows on the target machine. The broader product remains a development prototype. Do not describe the project as training new foundation models or providing a certified security platform.')

s=new('References and image credits','BMS / SOURCES')
left=[('Project evidence','Repository source and dated test records [R1, R2]'),('Ollama and Qwen','github.com/ollama/ollama • huggingface.co/Qwen'),('MLX and MFLUX','github.com/ml-explore/mlx • github.com/filipstrand/mflux'),('Music and video','Hugging Face model cards for Meta, damo-vilab and Lightricks')]
for i,(h,b) in enumerate(left):tx(s,h,.65,1.95+i*1.08,7.6,.4,22,bold=True);tx(s,b,.65,2.42+i*1.08,7.6,.5,15,'muted')
img(s,'jecrc-logo-official.png',9.1,2.1,3.4,1.7);tx(s,'JECRC logo and campus photo\nOfficial university campus page',8.95,4.15,3.8,1.35,17,bold=True);tx(s,'jecrcuniversity.edu.in/\njecrc-university-campus/',8.95,5.65,3.9,.65,14,'muted');tx(s,'All app screenshots are direct captures of BMS with public demo content.',.65,6.65,12,.3,12,'muted')
notes(s,'The full report contains the numbered references and exact asset sources. The university logo and photograph belong to their respective owners. Model licences differ, so free local use must not be described as unrestricted redistribution. Screenshots are real app captures; the architecture illustration is explanatory artwork. Online sources accessed 23 November 2026.')

s=new('Thank you','BMS / BUILT IN MANAGEMENT SYSTEM',True)
tx(s,'Questions and live demonstration',.65,2.25,11.6,1.0,37,'white',True)
tx(s,'Divyan Choudhary  |  23bcon1995\nNikhil Sharma  |  23bcon1996',.65,4.0,9,1.25,25,'green')
tx(s,'JECRC University  •  Semester 7',.65,5.75,10,.5,23,'white')
notes(s,'Invite questions about architecture, data flow, model selection, evidence, memory constraints and recovery. Open the application for the prepared demonstration. If asked whether every roadmap feature is complete, explain that this is the tested local workspace prototype and identify the remaining work clearly.')
P.save(OUT/'BMS_Project_Presentation.pptx')
(OUT/'README.txt').write_text('BMS — Built in Management System\nJECRC University • Semester 7\nDivyan Choudhary • 23bcon1995\nNikhil Sharma • 23bcon1996\n\nBMS_Project_Report.docx: editable report\nBMS_Project_Report.pdf: printable report\nBMS_Project_Presentation.pptx: editable slides with speaker notes\nassets/: real screenshots, official institutional assets and source records\n\nOpen Start BMS.command in the existing AI_CORE_PROJECT directory to launch the application. Existing folder names and .aicore backups remain for compatibility. The report describes a development prototype and distinguishes demonstrated features from future work.\n')
print('Built report and',len(P.slides),'editable slides')
