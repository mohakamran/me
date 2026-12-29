/* Focused pages for what recruiters and clients search for: hiring, services, all projects and research. Called by build.js.
   Every claim here is also on the home page; keep them in step. */
const Q = {
  hire: {
    en: {
      nav: 'Hire me', title: 'Hire a Full Stack & AI Engineer in Japan', desc: 'Muhammad Kamran is a full stack and AI engineer in Kitakyushu, Japan. 5+ years with Laravel, React and Python. Open to full-time roles, including Tokyo.',
      h1: 'Hire a full stack and AI engineer in Japan', lead: 'I am Muhammad Kamran, a full stack engineer with 5+ years of experience who now focuses on AI engineering. I live in Kitakyushu, Fukuoka, and I am open to full-time roles anywhere in Japan and to remote freelance work.',
      body: [
        ['The short version for recruiters', ['<strong>Roles:</strong> AI engineer, full stack engineer, or backend engineer with AI work', '<strong>Location:</strong> Kitakyushu now; open to Tokyo, Fukuoka, Osaka and the rest of Japan', '<strong>Visa:</strong> student visa valid until November 2029; I can change to a work visa on receiving an offer', '<strong>Languages:</strong> English at business level; basic conversational Japanese, and improving', '<strong>Education:</strong> M.Sc. in Applied Information Systems, University of Kitakyushu (2026), as a MEXT scholar', '<strong>Reply time:</strong> usually within 24 hours']],
        ['What I bring to a team', 'For nearly four years I was a full stack engineer at Reblate Solutions, where I helped ship 15+ production web apps. I worked on whole features: database design, Laravel and PHP back ends, REST APIs and React front ends. One of them, the company CRM, improved team workflow efficiency by 70%.', 'Since August 2024 I have worked independently for startups and small businesses. I build web apps and add AI features such as assistants, document search and automation, from requirements to deployment.'],
        ['AI engineering with tests behind it', 'My recent projects are LLM applications with the parts that make them dependable: page-level citations, validated outputs, safety rules and automated tests. <a href="{b}projects/japanese-ai-tutor/">Japanese AI Tutor</a> has 208 passing tests, <a href="{b}projects/personal-doctor-ai/">Personal Doctor AI</a> has 69 and <a href="{b}projects/scholaria/">Scholaria</a> has 64. The code is on GitHub, so you can read it before we talk.'],
        ['Skills I use', '<strong>AI:</strong> OpenAI, Claude and Gemini APIs, Ollama, LangChain, RAG, FAISS, Pinecone, prompt engineering and structured outputs.', '<strong>Engineering:</strong> Python, FastAPI, pytest, PHP, Laravel, React, Next.js, TypeScript, Node.js, PostgreSQL, MySQL, MongoDB, Redis, Docker and GitHub Actions.']
      ],
      faq: [['Can he work in Japan full-time?', 'Yes. He already lives in Japan on a student visa valid until November 2029 and can change to a work visa on receiving a job offer.'], ['Is he open to relocating to Tokyo?', 'Yes. He is open to roles anywhere in Japan, including Tokyo.'], ['Does he speak Japanese?', 'He speaks and understands Japanese at a basic conversational level and is actively improving it. He works in English at a business level.'], ['Does he take freelance projects?', 'Yes. He takes remote freelance projects for clients in Japan and abroad, and usually replies within 24 hours.']]
    },
    ja: {
      nav: '採用担当者の方へ', title: 'AIエンジニア・フルスタックエンジニア採用', desc: '福岡県北九州市在住のフルスタック＆AIエンジニア。Laravel・React・Pythonで実務5年以上。東京を含む日本全国の正社員とリモートの業務委託に対応。在留資格・経歴・スキルを掲載。',
      h1: 'AIエンジニア・フルスタックエンジニアをお探しの方へ', lead: 'ムハンマド・カムランと申します。実務経験5年以上のフルスタックエンジニアで、現在はAIエンジニアリングに注力しています。福岡県北九州市に在住し、日本全国の正社員ポジションとリモートの業務委託を探しています。',
      body: [
        ['採用担当者向けの要点', ['<strong>希望職種：</strong>AIエンジニア、フルスタックエンジニア、AI関連のバックエンドエンジニア', '<strong>勤務地：</strong>現在は北九州市。東京・福岡・大阪など日本全国に対応', '<strong>在留資格：</strong>留学（2029年11月まで有効）。内定後は就労ビザへの変更が可能', '<strong>言語：</strong>英語はビジネスレベル、日本語は日常会話の基礎レベル（学習中）', '<strong>学歴：</strong>北九州市立大学大学院 応用情報システム 修士（2026年修了、文部科学省 国費留学生）', '<strong>返信：</strong>通常24時間以内']],
        ['チームに貢献できること', 'Reblate Solutionsではフルスタックエンジニアとして約4年間勤務し、15件以上の本番Webアプリの開発に携わりました。データベース設計、Laravel・PHPのバックエンド、REST API、Reactのフロントエンドまで、機能単位で一貫して担当しました。社内CRMでは、チームの業務効率を70%改善しています。', '2024年8月からは独立し、スタートアップや中小企業のWebアプリ開発と、AIアシスタント・文書検索・業務自動化などのAI機能の導入を、要件定義からデプロイまで担当しています。'],
        ['テストで裏付けるAI開発', '最近のプロジェクトはLLMアプリが中心です。ページ単位の引用、出力の検証、安全ルール、自動テストなど、AIを信頼できるものにする部分まで作り込んでいます。自動テストの件数は、<a href="{b}projects/japanese-ai-tutor/">Japanese AI Tutor</a>が208件、<a href="{b}projects/personal-doctor-ai/">Personal Doctor AI</a>が69件、<a href="{b}projects/scholaria/">Scholaria</a>が64件です。コードはGitHubで公開しているため、面談の前にご確認いただけます。'],
        ['使用技術', '<strong>AI：</strong>OpenAI・Claude・Gemini API、Ollama、LangChain、RAG、FAISS、Pinecone、プロンプトエンジニアリング、構造化出力', '<strong>開発：</strong>Python、FastAPI、pytest、PHP、Laravel、React、Next.js、TypeScript、Node.js、PostgreSQL、MySQL、MongoDB、Redis、Docker、GitHub Actions']
      ],
      faq: [['日本で正社員として働けますか？', 'はい。すでに日本に在住しており、在留資格は「留学」（2029年11月まで有効）です。内定後は就労ビザへの変更が可能です。'], ['東京での勤務は可能ですか？', 'はい。東京を含む日本全国の勤務地に対応しています。'], ['日本語は話せますか？', '日常会話の基礎レベルで話す・聞くことができ、現在も学習を続けています。英語はビジネスレベルです。'], ['業務委託も依頼できますか？', 'はい。国内外のクライアントからリモートの業務委託を受け付けています。通常24時間以内に返信します。']]
    }, projects: ['scholaria', 'gymflow', 'personal-doctor-ai']
  },
  services: {
    en: {
      nav: 'Services', title: 'AI and Web Development Services', desc: 'LLM apps, RAG document search, AI automation and full stack web development with Laravel, React and Next.js. Remote freelance work for clients worldwide.',
      h1: 'AI and web development services', lead: 'I help startups and small businesses build web apps and add AI that does useful work. One engineer from the first call to deployment, fully remote, in English or simple Japanese.',
      body: [
        ['LLM apps and RAG', 'Assistants and document search that answer from your own files and show where each answer came from. <a href="{b}services/llm-rag-development/">See LLM app and RAG development</a>.'],
        ['AI automation', 'Workflows where AI drafts and a person approves: customer enquiries, document processing and reports. <a href="{b}services/ai-automation/">See AI automation</a>.'],
        ['Full stack web development', 'Web apps, dashboards, SaaS products and online stores with Laravel, React, Next.js and Node.js. <a href="{b}services/web-development/">See web development</a>.'],
        ['How a project runs', ['<strong>Intro call:</strong> we talk about your goal, your data and what success looks like', '<strong>Scope and plan:</strong> you get clear milestones before any code is written', '<strong>Build:</strong> you see working demos as I go', '<strong>Test and review:</strong> automated tests, plus your feedback', '<strong>Launch:</strong> I deploy it and hand over the code']]
      ],
      faq: [['Do you work with companies outside Japan?', 'Yes. I work remotely with clients in Japan and abroad.'], ['Can you add AI to an app we already have?', 'Yes. An AI feature can sit beside your current product through an API, so you do not need to rebuild it.'], ['How do we start?', 'Send a short message with your goal through the contact form. I usually reply within 24 hours.']]
    },
    ja: {
      nav: 'サービス', title: 'AI開発・Web開発サービス', desc: 'LLMアプリ、RAGによる文書検索、AIによる業務自動化、Laravel・React・Next.jsのWebアプリ開発。国内外の企業からリモートの業務委託を受け付けています。',
      h1: 'AI開発・Web開発サービス', lead: 'スタートアップや中小企業のWebアプリ開発と、実務で役立つAI機能の導入をお手伝いします。最初のご相談からデプロイまで一人のエンジニアが担当し、すべてリモートで対応します。英語、またはやさしい日本語でご相談ください。',
      body: [
        ['LLMアプリ・RAG開発', '自社の文書をもとに回答し、出典まで示すAIアシスタントや文書検索を開発します。<a href="{b}services/llm-rag-development/">LLMアプリ・RAG開発の詳細</a>'],
        ['AIによる業務自動化', '問い合わせ対応、書類処理、レポート作成などで、AIが下書きし、人が承認する仕組みを作ります。<a href="{b}services/ai-automation/">AI業務自動化の詳細</a>'],
        ['フルスタックWeb開発', 'Laravel・React・Next.js・Node.jsで、Webアプリ、管理画面、SaaS、ECサイトを開発します。<a href="{b}services/web-development/">Web開発の詳細</a>'],
        ['進め方', ['<strong>初回相談：</strong>目的、お持ちのデータ、目指す成果をうかがいます', '<strong>範囲と計画：</strong>開発の前に、明確なマイルストーンをご提示します', '<strong>開発：</strong>動くデモをお見せしながら進めます', '<strong>テストと確認：</strong>自動テストに加え、ご意見を反映します', '<strong>公開：</strong>デプロイし、コードをお渡しします']]
      ],
      faq: [['海外の企業からも依頼できますか？', 'はい。国内外のクライアントにリモートで対応しています。'], ['既存のアプリにAIを追加できますか？', 'はい。APIを通じて現在のプロダクトにAI機能を追加できるため、作り直す必要はありません。'], ['どのように始めればよいですか？', 'お問い合わせフォームから、目的を簡単にお送りください。通常24時間以内に返信します。']]
    }, projects: ['scholaria', 'medicore', 'jobai-japan']
  },
  'services/llm-rag-development': {
    parent: 'services', service: 'LLM application and RAG development',
    en: {
      nav: 'LLM apps & RAG', title: 'LLM App & RAG Developer in Japan', desc: 'Private AI assistants and document search with page-level citations, built with Python, FastAPI, OpenAI, Ollama and LangChain. See tested, open-source examples.',
      h1: 'LLM app and RAG development', lead: 'I build AI assistants that answer from your documents, show their sources and say so when the answer is not there.',
      body: [
        ['What RAG does for your business', 'A general chatbot does not know your manuals, contracts or product data. Retrieval-augmented generation (RAG) finds the right passages in your own files first, and only then asks the language model to answer. Your team gets an answer with a page number they can check.'],
        ['What I can build', ['Document question-and-answer over PDFs, manuals and policies', 'Internal assistants for support and operations teams', 'Chat features inside a web app, with streamed answers', 'Private assistants that run on your own computer, so no data leaves it', 'Structured extraction: turning text into checked, typed data']],
        ['How I keep answers dependable', ['Citations are checked in code, and invalid page references are removed', 'If nothing relevant is found, the model is not asked to guess', 'Outputs are validated against a schema before they are saved', 'Uploaded documents are treated as untrusted, to block prompt injection', 'Automated tests run on every change']],
        ['Proof: Scholaria', '<a href="{b}projects/scholaria/">Scholaria</a> is a research assistant that runs fully offline on an 8 GB laptop. It answers from uploaded papers with page citations and has 64 passing tests. <a href="{b}projects/personal-doctor-ai/">Personal Doctor AI</a> adds streamed chat and a safety check that runs before any model call.'],
        ['Tools', 'Python, FastAPI, LangChain, FAISS, Pinecone, SQLite FTS5, OpenAI, Claude and Gemini APIs, Ollama for local models, React and Streamlit for the interface.']
      ],
      faq: [['Can the AI run without sending our data to the cloud?', 'Yes. With a local model through Ollama, documents and questions stay on your own machine. Scholaria works this way.'], ['Which language models do you use?', 'OpenAI, Claude and Gemini through their APIs, and open models through Ollama. The choice depends on privacy, quality and cost.'], ['Will the AI make things up?', 'No system removes that risk completely. Citations, validation and a rule to stop when nothing relevant is found reduce it, and make mistakes easy to spot.']]
    },
    ja: {
      nav: 'LLMアプリ・RAG', title: 'LLMアプリ・RAG開発エンジニア', desc: 'ページ単位の引用付き文書検索や社内AIアシスタントを開発。Python・FastAPI・OpenAI・Ollama・LangChainに対応。テスト済みのオープンソース事例も掲載しています。',
      h1: 'LLMアプリ・RAG開発', lead: '自社の文書をもとに回答し、出典を示し、答えが見つからないときは「ない」と伝えるAIアシスタントを開発します。',
      body: [
        ['RAGでできること', '一般的なチャットAIは、自社のマニュアルや契約書、製品データを知りません。RAG（検索拡張生成）は、まず自社の文書から該当箇所を探し、その内容をもとに言語モデルが回答します。ページ番号付きの回答なので、担当者がすぐに確認できます。'],
        ['開発できるもの', ['PDF・マニュアル・社内規程を対象にした質問応答', 'サポートや業務部門向けの社内アシスタント', 'Webアプリに組み込む、ストリーミング回答のチャット機能', 'データを外部に送らず、自分のPC上で動くプライベートなアシスタント', '文章から、検証済みの構造化データを取り出す機能']],
        ['回答の信頼性を高める方法', ['引用をコードで確認し、無効なページ番号を取り除く', '関連する情報がなければ、モデルに推測させない', '保存する前に、出力をスキーマで検証する', 'アップロードされた文書を信頼できない入力として扱い、プロンプトインジェクションを防ぐ', '変更のたびに自動テストを実行する']],
        ['開発事例：Scholaria', '<a href="{b}projects/scholaria/">Scholaria</a>は、メモリ8GBのノートPCで完全にオフラインで動く研究アシスタントです。アップロードした論文をもとにページ番号付きで回答し、64件の自動テストに合格しています。<a href="{b}projects/personal-doctor-ai/">Personal Doctor AI</a>では、ストリーミングのチャットと、モデルを呼び出す前に働く安全チェックを実装しました。'],
        ['使用技術', 'Python、FastAPI、LangChain、FAISS、Pinecone、SQLite FTS5、OpenAI・Claude・Gemini API、ローカルモデル用のOllama、画面にはReactとStreamlitを使います。']
      ],
      faq: [['データをクラウドに送らずに使えますか？', 'はい。Ollamaでローカルモデルを使えば、文書も質問も自分のPCの中にとどまります。Scholariaはこの方式です。'], ['どの言語モデルに対応していますか？', 'OpenAI・Claude・GeminiのAPIと、Ollamaで動くオープンモデルに対応しています。プライバシー、品質、コストに応じて選びます。'], ['AIが誤った回答をすることはありませんか？', '完全になくすことはできません。引用の表示、出力の検証、情報がないときは回答しないルールによって減らし、誤りに気づきやすくします。']]
    }, projects: ['scholaria', 'personal-doctor-ai', 'japanese-ai-tutor']
  },
  'services/ai-automation': {
    parent: 'services', service: 'AI workflow automation',
    en: {
      nav: 'AI automation', title: 'AI Automation for Small Businesses', desc: 'AI automation for customer enquiries, document processing and reports. AI drafts, your team approves. Built with Python and FastAPI by an engineer in Japan.',
      h1: 'AI automation for small businesses', lead: 'AI prepares the routine work and your team makes the final decision. You save time without handing over control.',
      body: [
        ['Work that suits AI automation', ['Drafting replies to customer enquiries', 'Reading documents and filling in structured records', 'Summarising files, feedback or meeting notes', 'Preparing regular reports', 'Creating documents in two languages from one source']],
        ['A person stays in charge', 'I start by agreeing on what the AI may do alone, what needs approval and what it may never promise. The AI then writes a draft, code checks the result, and someone on your team approves it before it reaches a customer.'],
        ['Rules in code, not only in prompts', 'Prices, scores, totals and permissions belong in ordinary code that gives the same answer every time. The language model handles the wording. This split keeps results predictable and easier to test.'],
        ['Proof: JobAI Japan', '<a href="{b}projects/jobai-japan/">JobAI Japan</a> turns one English CV into structured Japanese résumé documents that the user can edit by hand. <a href="{b}projects/japanese-ai-tutor/">Japanese AI Tutor</a> validates every AI lesson before saving it and does all scoring in plain Python, with 208 passing tests.'],
        ['Tools', 'Python, FastAPI, OpenAI, Claude and Gemini APIs, Pydantic for validation, pytest, Docker and GitHub Actions, connected to your current systems through REST APIs.']
      ],
      faq: [['Which task should we automate first?', 'Pick one that is frequent, follows clear rules and is easy for a person to check. Enquiry replies and document entry are common starting points.'], ['Do we need to replace our current software?', 'Usually not. If your tools have an API or can export files, the automation can work alongside them.'], ['Is our data safe?', 'We decide at the start what data the AI may see. Sensitive work can run on a local model, so it never leaves your computer.']]
    },
    ja: {
      nav: 'AI業務自動化', title: '中小企業向けAI業務自動化', desc: '問い合わせ対応、書類処理、レポート作成をAIで効率化。AIが下書きし、人が承認する安心の仕組みを、福岡県北九州市のエンジニアがPython・FastAPIで開発します。',
      h1: '中小企業向けのAI業務自動化', lead: '定型業務はAIが準備し、最終判断はチームが行います。主導権を手放さずに、時間を節約できます。',
      body: [
        ['AI自動化に向いている業務', ['お客様からの問い合わせへの返信の下書き', '書類の読み取りと、データの入力', '資料、フィードバック、議事録の要約', '定期レポートの作成', '1つの原稿から2か国語の文書を作成']],
        ['最終判断は人が行います', '最初に、AIだけで行ってよいこと、承認が必要なこと、AIに約束させてはいけないことを決めます。そのうえで、AIが下書きし、コードが結果を確認し、担当者が承認してからお客様に届きます。'],
        ['ルールはプロンプトだけでなくコードで', '価格、点数、合計、権限などは、毎回同じ結果になる通常のコードで処理します。言語モデルが担当するのは文章です。役割を分けることで、結果が安定し、テストもしやすくなります。'],
        ['開発事例：JobAI Japan', '<a href="{b}projects/jobai-japan/">JobAI Japan</a>は、1つの英文CVから日本語の履歴書・職務経歴書を作成し、利用者が手直しできるアプリです。<a href="{b}projects/japanese-ai-tutor/">Japanese AI Tutor</a>では、AIが作るすべてのレッスンを保存前に検証し、採点は通常のPythonで行っています。208件の自動テストに合格しています。'],
        ['使用技術', 'Python、FastAPI、OpenAI・Claude・Gemini API、検証用のPydantic、pytest、Docker、GitHub Actions。現在お使いのシステムとはREST APIで連携します。']
      ],
      faq: [['最初にどの業務を自動化すべきですか？', '頻度が高く、ルールが明確で、人が確認しやすい業務がおすすめです。問い合わせの返信や書類入力から始めるとよいでしょう。'], ['今のソフトを入れ替える必要がありますか？', '多くの場合は不要です。APIやファイル出力があれば、今のツールと組み合わせて使えます。'], ['データの安全性は大丈夫ですか？', 'AIに見せるデータの範囲を最初に決めます。機密性の高い業務はローカルモデルで処理し、データを外に出さないこともできます。']]
    }, projects: ['jobai-japan', 'japanese-ai-tutor', 'learnflow']
  },
  'services/web-development': {
    parent: 'services', service: 'Full stack web development',
    en: {
      nav: 'Web development', title: 'Laravel, React & Next.js Developer', desc: 'Freelance full stack web developer in Japan with 5+ years in Laravel, PHP, React and Next.js. SaaS, dashboards, ERPs, online stores and WordPress sites.',
      h1: 'Laravel, React and Next.js web development', lead: 'I build complete web apps: the database, the back end, the interface and the deployment. 5+ years of professional work and 15+ production apps at my last company.',
      body: [
        ['What I can build', ['SaaS products with separate workspaces for each customer', 'Business systems: CRM, ERP, inventory and booking', 'Admin dashboards and reports', 'REST APIs for web and mobile apps', 'Online stores with Shopify and WooCommerce, including payments', 'Company websites with WordPress or Next.js']],
        ['Back end: Laravel, PHP, Python and Node.js', '<a href="{b}projects/gymflow/">GymFlow</a> is a Laravel SaaS where every gym has its own isolated workspace, with 85 passing tests. <a href="{b}projects/medicore/">MediCore</a> is a pharmacy ERP with batch and expiry inventory, a barcode point of sale and an audit trail, with 88 passing tests.'],
        ['Front end: React, Next.js and TypeScript', 'I build responsive interfaces that work on phones, tablets and desktops. <a href="{b}projects/pixelforge/">PixelForge</a> edits images fully in the browser, and <a href="{b}projects/michi-driving-simulator/">MICHI</a> is a 3D driving simulator built with React and three.js.'],
        ['Web apps with AI built in', 'I can add a chat assistant, document search or automatic drafting to your product, with streamed answers and usage limits. Read more about <a href="{b}services/llm-rag-development/">LLM apps and RAG</a>.'],
        ['Tools', 'Laravel, PHP, Python, FastAPI, Node.js, React, Next.js, TypeScript, Tailwind CSS, PostgreSQL, MySQL, MongoDB, Redis, Docker and GitHub Actions.']
      ],
      faq: [['Can you take over an existing Laravel or React project?', 'Yes. I start by reading the code and running it, then suggest what to fix first.'], ['Do you build bilingual English and Japanese sites?', 'Yes. This website is an example: every page exists in both languages, with the right language links for Google.'], ['Do you build WordPress and Shopify sites?', 'Yes. I have built custom WordPress, WooCommerce and Shopify stores, including payment integrations.']]
    },
    ja: {
      nav: 'Web開発', title: 'Laravel・React・Next.js開発エンジニア', desc: 'Laravel・PHP・React・Next.jsで実務5年以上のフルスタックエンジニア。SaaS、業務システム、管理画面、ECサイト、WordPressサイトの開発を業務委託で承ります。',
      h1: 'Laravel・React・Next.jsのWeb開発', lead: 'データベース、バックエンド、画面、デプロイまで、Webアプリ全体を開発します。実務経験は5年以上、前職では15件以上の本番アプリに携わりました。',
      body: [
        ['開発できるもの', ['顧客ごとに環境を分けたSaaS', 'CRM・ERP・在庫管理・予約などの業務システム', '管理画面とレポート', 'Web・モバイルアプリ向けのREST API', 'ShopifyやWooCommerceによる決済対応のECサイト', 'WordPressやNext.jsによる企業サイト']],
        ['バックエンド：Laravel・PHP・Python・Node.js', '<a href="{b}projects/gymflow/">GymFlow</a>は、ジムごとに独立した環境を持つLaravel製のSaaSで、85件の自動テストに合格しています。<a href="{b}projects/medicore/">MediCore</a>は、ロット・使用期限別の在庫管理、バーコードPOS、監査ログを備えた薬局向けERPで、88件の自動テストに合格しています。'],
        ['フロントエンド：React・Next.js・TypeScript', 'スマートフォン、タブレット、パソコンで使いやすい画面を作ります。<a href="{b}projects/pixelforge/">PixelForge</a>はブラウザだけで画像を編集でき、<a href="{b}projects/michi-driving-simulator/">MICHI</a>はReactとthree.jsで作った3D運転シミュレーターです。'],
        ['AIを組み込んだWebアプリ', 'チャットアシスタント、文書検索、自動下書きなどを、ストリーミング回答や利用制限とあわせて組み込めます。詳しくは<a href="{b}services/llm-rag-development/">LLMアプリ・RAG開発</a>をご覧ください。'],
        ['使用技術', 'Laravel、PHP、Python、FastAPI、Node.js、React、Next.js、TypeScript、Tailwind CSS、PostgreSQL、MySQL、MongoDB、Redis、Docker、GitHub Actions']
      ],
      faq: [['既存のLaravelやReactのプロジェクトを引き継げますか？', 'はい。まずコードを読み、実際に動かしたうえで、優先して直すべき点をご提案します。'], ['日本語と英語のサイトを作れますか？', 'はい。このサイトがその例です。すべてのページを両言語で用意し、Google向けの言語設定も行っています。'], ['WordPressやShopifyにも対応していますか？', 'はい。WordPress、WooCommerce、Shopifyのカスタムストアを、決済連携も含めて構築してきました。']]
    }, projects: ['gymflow', 'medicore', 'pixelforge']
  },
  projects: {
    en: { nav: 'All projects', title: 'AI and Web Development Projects', desc: 'All 34 projects by Muhammad Kamran: LLM and RAG apps, Laravel SaaS and ERP, React and Next.js web apps, WordPress sites and a school website in three languages.', h1: 'AI and web development projects', lead: 'Every project in one list: eight with a full page, my two games, then the rest with live links and source code where I can share them.', a: 'Case studies', p: 'Products', b: 'More projects', body: [] },
    ja: { nav: 'すべての制作実績', title: 'AI・Webアプリの制作実績', desc: 'ムハンマド・カムランの全34件の制作実績。LLM・RAGアプリ、LaravelのSaaS・ERP、React・Next.jsのWebアプリ、WordPressサイト、3言語対応の学校サイトを掲載。', h1: 'AI・Webアプリの制作実績', lead: '全プロジェクトの一覧です。詳細ページのある8件、自作ゲーム2本に続き、公開できるものはサイトやソースコードへのリンク付きで掲載しています。', a: '開発事例', p: 'プロダクト', b: 'その他のプロジェクト', body: [] }
  },
  research: {
    en: { nav: 'Research', title: 'Research: Driving & Speech', desc: 'First-author papers by Muhammad Kamran, University of Kitakyushu: collision risk in the CARLA simulator, the /ai/ diphthong and articulatory visualization.', h1: 'Research papers on driving simulation and speech', lead: 'Three first-author papers from my M.Sc. at the University of Kitakyushu, all presented at international conferences in 2026.', cite: 'How to cite', body: [['Try the ideas', 'The home page has two small demos based on these topics: <a href="{b}#brake">how weather changes stopping distance</a> and <a href="{b}#vowel">how a vowel moves</a>. They are simplified models for teaching, not data from the papers.'], ['Why it matters for my engineering', 'The research trained me to plan experiments, analyse data in Python and explain results clearly. It also led to <a href="{b}projects/michi-driving-simulator/">MICHI</a>, an open-source Japanese driving simulator that runs in the browser and exports driving data.']] },
    ja: { nav: '研究業績', title: '研究業績：運転シミュレーション・音声', desc: '北九州市立大学大学院での筆頭著者論文3件。CARLAを用いた衝突リスクの研究、二重母音/ai/の音響分析、調音運動の可視化など、2026年の国際会議で発表した内容と論文へのリンクを掲載。', h1: '運転シミュレーションと音声に関する研究論文', lead: '北九州市立大学大学院の修士課程で執筆した筆頭著者論文3件です。いずれも2026年の国際会議で発表しました。', cite: '引用', body: [['研究を体験する', 'トップページで、研究テーマをもとにした2つのデモを試せます。<a href="{b}#brake">天候による停止距離の変化</a>と<a href="{b}#vowel">母音の動き</a>です。学習用の簡略モデルで、論文のデータではありません。'], ['エンジニアリングへの活用', '研究を通して、実験の計画、Pythonによるデータ分析、結果をわかりやすく伝える力を身につけました。ブラウザで動き、運転データを出力できるオープンソースの日本の運転シミュレーター<a href="{b}projects/michi-driving-simulator/">MICHI</a>にもつながっています。']] }
  }
};
const W = { en: { faq: 'Common questions', see: 'Projects that show this', cta: 'Tell me what you need', ctaP: 'Send a role or a project idea. I usually reply within 24 hours, in English or simple Japanese.', btn: 'Contact me', cv: 'Download resume', more: 'You may also like' }, ja: { faq: 'よくある質問', see: '関連するプロジェクト', cta: 'お気軽にご相談ください', ctaP: '採用やプロジェクトのご相談をお待ちしています。通常24時間以内に、英語またはやさしい日本語で返信します。', btn: 'お問い合わせ', cv: '履歴書をダウンロード', more: '関連ページ' } };
const slugs = Object.keys(Q);

function topics({ lang, t, pick, esc, R, data, all, own, shell, SITE, write }) {
  const base = lang === 'ja' ? '/ja/' : '/', abs = SITE + (lang === 'ja' ? 'ja/' : ''), L = W[lang], strip = s => s.replace(/<[^>]+>/g, ''), T = o => esc(pick(o));
  const ids = new Set(all.map(p => p.id)), card = id => { const p = own.concat(all).find(q => q.id === id); return `<li><a href="${base}${own.includes(p) ? 'products' : 'projects'}/${p.id}/"><img src="/${p.image.replace('.webp', '-sm.webp')}" width="640" height="400" loading="lazy" alt="">${T(p.title)}</a><p>${T(p.summary)}</p></li>`; };
  slugs.forEach(slug => {
    const q = Q[slug], c = q[lang], path = slug + '/', url = abs + path, person = { '@type': 'Person', '@id': SITE + '#person', name: 'Muhammad Kamran', url: SITE, jobTitle: 'Full Stack & AI Engineer' };
    const trail = [[t('page.home'), abs]].concat(q.parent ? [[Q[q.parent][lang].nav, abs + q.parent + '/']] : [], [[c.nav, url]]);
    const fill = s => s.replace(/\{b\}/g, base), sec = b => `<section><h2>${b[0]}</h2>${b.slice(1).map(x => Array.isArray(x) ? `<ul class="ticks">${x.map(i => `<li>${fill(i)}</li>`).join('')}</ul>` : `<p>${fill(x)}</p>`).join('')}</section>`;
    let mid = '', extra = [];
    if (slug === 'projects') {
      const rest = data.archive, cases = data.featured;
      mid = `<section class="more"><h2>${c.a}</h2><ul>${cases.map(p => card(p.id)).join('')}</ul></section><section class="more"><h2>${c.p}</h2><ul>${data.products.map(p => card(p.id)).join('')}</ul></section><section class="more"><h2>${c.b}</h2><ul>${rest.map(p => { const to = p.live || p.github; return `<li>${to ? `<a href="${to}" target="_blank" rel="noopener">` : '<div>'}<img src="/${p.image.replace('.webp', '-sm.webp')}" width="640" height="400" loading="lazy" alt="">${T(p.title)}${to ? '</a>' : '</div>'}<p>${T(p.desc)}</p><p class="tags">${esc((p.tags || []).join(', '))}</p></li>`; }).join('')}</ul></section>`;
      extra.push({ '@type': 'ItemList', name: c.h1, numberOfItems: cases.length, itemListElement: cases.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: pick(p.title), url: abs + 'projects/' + p.id + '/' })) });
    } else if (slug === 'research') {
      mid = `<div class="pg-pubs">${R.pubs().replace(/<button[\s\S]*?<\/button>/g, '')}</div>`;
      data.publications.forEach((p, i) => extra.push(Object.assign({ '@type': 'ScholarlyArticle', '@id': SITE + '#paper-' + (i + 1), headline: p.title, inLanguage: 'en', author: p.authors.map((a, j) => j ? { '@type': 'Person', name: a } : { '@id': SITE + '#person' }) }, p.desc ? { abstract: p.desc.en } : {}, p.status === 'published' ? { datePublished: p.date } : {}, p.doi ? { sameAs: 'https://doi.org/' + p.doi } : {})));
    }
    const text = c.body.map(sec).join(''), faq = c.faq ? `<section class="pg-faq"><h2>${L.faq}</h2>${c.faq.map(f => `<details open><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</section>` : '';
    const near = slugs.filter(s => s !== slug && s !== q.parent).slice(0, 6), aside = `<aside><h2>${L.more}</h2><ul class="pg-near">${near.map(s => `<li><a href="${base}${s}/">${Q[s][lang].nav}</a></li>`).join('')}</ul></aside>`;
    const ld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: trail.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: x[1] })) },
      Object.assign({ '@type': slug === 'projects' || slug === 'research' || slug === 'services' ? 'CollectionPage' : 'WebPage', '@id': url + '#page', url, name: c.h1, description: c.desc, inLanguage: lang, isPartOf: { '@id': SITE + '#website' } }, slug === 'hire' ? { mainEntity: { '@id': SITE + '#person' } } : { author: { '@id': SITE + '#person' } }), person,
      ...(q.service ? [{ '@type': 'Service', '@id': url + '#service', name: c.h1, serviceType: q.service, description: c.desc, url, provider: { '@id': SITE + '#person' }, areaServed: [{ '@type': 'Country', name: 'Japan' }, 'Worldwide (remote)'] }] : []),
      ...(c.faq ? [{ '@type': 'FAQPage', '@id': url + '#faq', inLanguage: lang, mainEntity: c.faq.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: strip(f[1]) } })) }] : []), ...extra] };
    const body = `<nav aria-label="Breadcrumb"><ol class="crumb">${trail.map((x, i) => i < trail.length - 1 ? `<li><a href="${x[1].replace(SITE, '/')}">${x[0]}</a></li>` : `<li aria-current="page">${x[0]}</li>`).join('')}</ol></nav>
<h1>${c.h1}</h1><p class="big">${c.lead}</p>
<p class="acts"><a class="btn" href="${base}#contact">${L.btn}</a><a class="btn line" href="/kamran-resume-${lang}.pdf" download>${L.cv}</a></p>
${mid}${text || faq ? `<div class="pg-g"><div>${text}${faq}</div>${aside}</div>` : ''}
${q.projects ? `<section class="more"><h2>${L.see}</h2><ul>${q.projects.map(card).join('')}</ul></section>` : ''}
<section class="pg-cta"><h2>${L.cta}</h2><p>${L.ctaP}</p><p class="acts"><a class="btn" href="${base}#contact">${L.btn}</a></p></section>`;
    write((lang === 'ja' ? 'ja/' : '') + path + 'index.html', shell({ title: c.title + ' | ' + (lang === 'ja' ? 'ムハンマド・カムラン' : 'Muhammad Kamran'), desc: c.desc, path, og: SITE + 'img/og-kamran.jpg', alt: c.h1, type: 'website', ld, body }));
  });
  return slugs;
}
topics.nav = lang => slugs.map(s => [s, Q[s][lang].nav]);
module.exports = topics;
