import { useState, useEffect } from 'react';
import { Copy, Book, Zap, Globe, Check } from 'lucide-react';

const CodeBlock = ({ language, code }: { language: string; code: string }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="relative group mt-4 mb-6 rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
            <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200">
                <span className="text-xs font-mono font-semibold text-slate-500 uppercase">{language}</span>
                <button
                    onClick={handleCopy}
                    className="p-1.5 rounded-md hover:bg-slate-200 transition-colors"
                >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                </button>
            </div>
            <pre className="p-4 overflow-x-auto text-sm font-mono leading-relaxed text-slate-800">
                <code>{code}</code>
            </pre>
        </div>
    );
};

const EndpointBadge = ({ method, path }: { method: 'GET' | 'POST'; path: string }) => (
    <div className="flex items-center gap-3 font-mono text-sm mb-4">
        <span className={`px-2 py-1 rounded text-xs font-bold ${method === 'GET'
            ? 'bg-blue-100 text-blue-700 border border-blue-200'
            : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
            }`}>
            {method}
        </span>
        <span className="text-slate-700 font-medium">{path}</span>
    </div>
);

const Section = ({ title, id, children }: { title: string; id: string; children: React.ReactNode }) => (
    <section id={id} className="scroll-mt-32 mb-20 border-b border-slate-100 pb-10 last:border-0">
        <h2 className="text-3xl font-bold text-slate-900 mb-6 flex items-center gap-3">
            {title}
        </h2>
        {children}
    </section>
);

export default function DocsPage() {
    const [activeSection, setActiveSection] = useState('overview');

    useEffect(() => {
        const handleScroll = () => {
            const sections = document.querySelectorAll('section[id]');
            sections.forEach(sec => {
                const top = sec.getBoundingClientRect().top;
                if (top > 0 && top < 300) {
                    setActiveSection(sec.id);
                }
            });
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollTo = (id: string) => {
        setActiveSection(id);
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen bg-white text-slate-900 selection:bg-blue-100 selection:text-blue-900">
            {/* Navbar */}
            <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
                <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                            <Book className="w-5 h-5" />
                        </div>
                        <span className="font-bold text-lg tracking-tight text-slate-900">FlowByte24 <span className="text-slate-500 font-normal">Docs</span></span>
                    </div>
                    <nav className="flex gap-8 text-sm font-medium text-slate-600">
                        <a href="/" className="hover:text-blue-600 transition-colors">Home</a>
                        <a href="/dashboard" className="hover:text-blue-600 transition-colors">Dashboard</a>
                        <a href="#" className="text-blue-600">Reference</a>
                    </nav>
                </div>
            </header>

            <div className="container mx-auto px-6 pt-28 pb-20 flex gap-16">
                {/* Sidebar */}
                <aside className="w-64 hidden lg:block sticky top-28 h-[calc(100vh-8rem)] overflow-y-auto">
                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 pl-3">Getting Started</h5>
                    <nav className="space-y-1 mb-8">
                        {['overview', 'authentication', 'rate-limits', 'errors'].map((item) => (
                            <button
                                key={item}
                                onClick={() => scrollTo(item)}
                                className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-all capitalize ${activeSection === item
                                    ? 'bg-blue-50 text-blue-700 border-l-2 border-blue-600'
                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-2 border-transparent'
                                    }`}
                            >
                                {item.replace('-', ' ')}
                            </button>
                        ))}
                    </nav>

                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 pl-3">WebSocket API</h5>
                    <nav className="space-y-1 mb-8">
                        {['ws-connection', 'ws-subscribe', 'ws-market-data'].map((item) => (
                            <button
                                key={item}
                                onClick={() => scrollTo(item)}
                                className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-all capitalize ${activeSection === item
                                    ? 'bg-blue-50 text-blue-700 border-l-2 border-blue-600'
                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-2 border-transparent'
                                    }`}
                            >
                                {item.replace('ws-', '').replace('-', ' ')}
                            </button>
                        ))}
                    </nav>

                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 pl-3">REST API</h5>
                    <nav className="space-y-1">
                        {['rest-stats', 'rest-billing', 'rest-instruments'].map((item) => (
                            <button
                                key={item}
                                onClick={() => scrollTo(item)}
                                className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-all capitalize ${activeSection === item
                                    ? 'bg-blue-50 text-blue-700 border-l-2 border-blue-600'
                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-2 border-transparent'
                                    }`}
                            >
                                {item.replace('rest-', '').replace('-', ' ')}
                            </button>
                        ))}
                    </nav>
                </aside>

                {/* Main Content */}
                <main className="flex-1 max-w-4xl">
                    <Section title="Overview" id="overview">
                        <p className="text-lg text-slate-600 leading-relaxed mb-6">
                            The FlowByte24 API empowers developers with ultra-low latency access to Indian equity and commodity markets (NSE, BSE, MCX).
                            Our infrastructure is designed for high-frequency trading, offering sub-millisecond data delivery via WebSocket and robust account management via REST.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50">
                                <h3 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
                                    <Zap className="w-4 h-4 text-blue-600" /> Real-time Streaming
                                </h3>
                                <p className="text-sm text-slate-600">Connect to our edge locations using the WebSocket API for live ticks.</p>
                            </div>
                            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50">
                                <h3 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
                                    <Globe className="w-4 h-4 text-emerald-600" /> Universal Access
                                </h3>
                                <p className="text-sm text-slate-600">Standardized JSON formats across all exchanges.</p>
                            </div>
                        </div>
                    </Section>

                    <Section title="Authentication" id="authentication">
                        <p className="text-slate-600 mb-4">
                            FlowByte24 uses API Keys to authenticate requests. You can view and manage your API keys in the <a href="/dashboard/keys" className="text-blue-600 hover:underline">Dashboard</a>.
                        </p>
                        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
                            <p className="text-sm text-yellow-800">
                                <strong>Safety:</strong> Your API keys carry many privileges, so be sure to keep them secure! Do not share your secret API keys in publicly accessible areas such as GitHub, client-side code, and so forth.
                            </p>
                        </div>
                        <h4 className="font-bold text-slate-900 mt-6 mb-2">Authorization Header</h4>
                        <p className="text-sm text-slate-600 mb-2">For REST API requests, include the API Key in the header.</p>
                        <CodeBlock language="bash" code="Authorization: Bearer <YOUR_API_KEY>" />
                    </Section>

                    <Section title="WebSocket Connection" id="ws-connection">
                        <p className="text-slate-600 mb-6">
                            The WebSocket feed is the primary interface for receiving market data. It maintains a persistent connection to our servers.
                        </p>
                        <h4 className="font-bold text-slate-900 mb-2">Endpoint</h4>
                        <CodeBlock language="bash" code="ws://localhost:8080/feed?token=<YOUR_API_KEY>" />

                        <h4 className="font-bold text-slate-900 mt-8 mb-4">Connection Lifecycle</h4>
                        <ul className="list-disc pl-5 space-y-2 text-slate-600 text-sm mb-6">
                            <li><strong>Connect:</strong> Establish headers and perform handshake.</li>
                            <li><strong>Authenticate:</strong> Token is validated immediately.</li>
                            <li><strong>Subscribe:</strong> Send JSON messages to request data for symbols.</li>
                            <li><strong>Heartbeat:</strong> Server sends Pings; Client must respond with Pongs or simply keep the connection alive.</li>
                        </ul>
                    </Section>

                    <Section title="Subscribe to Ticks" id="ws-subscribe">
                        <p className="text-slate-600 mb-4">
                            To receive updates, send a <code>subscribe</code> action with the desired list of trading symbols.
                        </p>
                        <CodeBlock language="json" code={`{
  "action": "subscribe",
  "exchange": "NSE",
  "symbols": ["RELIANCE", "TCS", "NIFTY50", "BANKNIFTY"]
}`} />
                        <p className="text-slate-500 text-sm mt-4">
                            <strong>Note:</strong> <code>NIFTY</code> is automatically aliased to <code>NIFTY50</code>.
                        </p>
                    </Section>

                    <Section title="Market Data Packet" id="ws-market-data">
                        <p className="text-slate-600 mb-4">
                            Market data pushes are sent as JSON objects with the type <code>MarketData</code>.
                        </p>
                        <CodeBlock language="json" code={`{
  "Type": "MarketData",
  "Data": {
    "Xchg": "NSE",
    "Symbol": "RELIANCE",
    "Token": "2885",
    "LTP": 2450.50,
    "NetChange": 15.20,
    "PercentChange": 0.62,
    "Open": 2440.00,
    "High": 2460.00,
    "Low": 2435.00,
    "Close": 2435.30,
    "Vol": 150240,
    "LTT": "14:30:01" 
  }
}`} />
                        <div className="mt-6 overflow-hidden rounded-lg border border-slate-200">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                                    <tr>
                                        <th className="px-4 py-3 font-semibold">Field</th>
                                        <th className="px-4 py-3 font-semibold">Type</th>
                                        <th className="px-4 py-3 font-semibold">Description</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    <tr>
                                        <td className="px-4 py-3 font-mono text-blue-600">LTP</td>
                                        <td className="px-4 py-3 text-slate-500">float</td>
                                        <td className="px-4 py-3 text-slate-700">Last Traded Price</td>
                                    </tr>
                                    <tr>
                                        <td className="px-4 py-3 font-mono text-blue-600">LTT</td>
                                        <td className="px-4 py-3 text-slate-500">string</td>
                                        <td className="px-4 py-3 text-slate-700">Last Trade Time</td>
                                    </tr>
                                    <tr>
                                        <td className="px-4 py-3 font-mono text-blue-600">Vol</td>
                                        <td className="px-4 py-3 text-slate-500">integer</td>
                                        <td className="px-4 py-3 text-slate-700">Volume traded today</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </Section>

                    <Section title="System Status" id="rest-stats">
                        <p className="text-slate-600 mb-4">
                            Check the health of the API server and the connection to upstream data providers.
                        </p>
                        <EndpointBadge method="GET" path="/api/health" />
                        <CodeBlock language="bash" code={`curl https://api.flowbyte24.com/api/health \\
  -H "Authorization: Bearer YOUR_KEY"`} />

                        <h4 className="font-bold text-slate-900 mt-6 mb-2">Response</h4>
                        <CodeBlock language="json" code={`{
  "status": "ok",
  "service": "api-server",
  "manager": {
    "active": "primary",
    "primaryConnected": true
  }
}`} />
                    </Section>

                    <Section title="Billing" id="rest-billing">
                        <p className="text-slate-600 mb-4">
                            Initiate a checkout session to upgrade your plan limits.
                        </p>
                        <EndpointBadge method="POST" path="/api/billing/checkout" />
                        <h4 className="font-bold text-slate-900 mt-6 mb-2">Parameters</h4>
                        <ul className="list-disc pl-5 space-y-2 text-slate-600 text-sm mb-6">
                            <li><code>planId</code> (string, required): The ID of the plan (e.g., <code>pro_monthly</code>, <code>enterprise</code>).</li>
                        </ul>
                        <CodeBlock language="json" code={`{
  "planId": "pro_monthly"
}`} />
                    </Section>

                    <Section title="Instruments & Symbols" id="rest-instruments">
                        <p className="text-slate-600 mb-4">
                            To subscribe to market data, you need the correct instrument Symbol. Use the Instruments API to search for valid symbols across exchanges.
                        </p>

                        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
                            <h5 className="font-bold text-blue-900 text-sm mb-1">Symbol Convention</h5>
                            <p className="text-sm text-blue-800">
                                Symbols are generally formatted as <code>EXCHANGE:TRADINGSYMBOL</code>.
                                <br />
                                Examples: <code>NSE:RELIANCE</code>, <code>NFO:NIFTY23DECFUT</code>, <code>MCX:GOLD</code>.
                            </p>
                        </div>

                        <EndpointBadge method="GET" path="/api/instruments" />
                        <p className="text-sm text-slate-600 mb-4">Search the master instrument list.</p>

                        <h4 className="font-bold text-slate-900 mt-4 mb-2">Query Parameters</h4>
                        <ul className="list-disc pl-5 space-y-1 text-slate-600 text-sm mb-4">
                            <li><code>exchange</code> (optional): NSE, BSE, NFO, MCX</li>
                            <li><code>type</code> (optional): EQUITY, FUTURE, OPTION</li>
                            <li><code>search</code> (optional): Search by name or symbol (e.g., "Reliance")</li>
                        </ul>

                        <CodeBlock language="bash" code={`curl "https://api.flowbyte24.com/api/instruments?exchange=NFO&type=FUTURE" \\
  -H "Authorization: Bearer YOUR_KEY"`} />

                        <h4 className="font-bold text-slate-900 mt-6 mb-2">Response Example</h4>
                        <CodeBlock language="json" code={`[
  {
    "token": "999901",
    "symbol": "NIFTY23DECFUT",
    "name": "NIFTY 28DEC23 FUT",
    "exchange": "NFO",
    "type": "FUTURE",
    "expiry": "2023-12-28"
  }
]`} />
                    </Section>

                </main>
            </div>
        </div>
    );
}
