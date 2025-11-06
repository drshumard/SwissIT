import { useState, useEffect } from 'react';
import '@/App.css';
import axios from 'axios';
import { Moon, Sun, Search, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CATEGORIES = [
  {
    name: 'Security & Crypto',
    icon: '🔐',
    tools: [
      { id: 'password-generator', name: 'Password Generator' },
      { id: 'hash-generator', name: 'Hash Generator' },
      { id: 'password-strength', name: 'Password Strength' },
      { id: 'bcrypt', name: 'Bcrypt Hash' },
    ]
  },
  {
    name: 'Network & DNS',
    icon: '🌐',
    tools: [
      { id: 'ip-tools', name: 'IP Address Tools' },
      { id: 'cidr-calculator', name: 'CIDR Calculator' },
    ]
  },
  {
    name: 'Development',
    icon: '💻',
    tools: [
      { id: 'json-validator', name: 'JSON Formatter' },
      { id: 'text-case', name: 'Text Case Converter' },
    ]
  },
  {
    name: 'Data Conversion',
    icon: '🔄',
    tools: [
      { id: 'base64', name: 'Base64 Encode/Decode' },
      { id: 'url-encode', name: 'URL Encode/Decode' },
      { id: 'number-converter', name: 'Number Converter' },
    ]
  },
  {
    name: 'System & DevOps',
    icon: '⚙️',
    tools: [
      { id: 'linux-permissions', name: 'Linux Permissions' },
    ]
  },
  {
    name: 'API & Web',
    icon: '🔌',
    tools: [
      { id: 'jwt-decoder', name: 'JWT Decoder' },
      { id: 'api-key-generator', name: 'API Key Generator' },
    ]
  },
  {
    name: 'Calculators',
    icon: '🧮',
    tools: [
      { id: 'uuid-generator', name: 'UUID Generator' },
      { id: 'unix-timestamp', name: 'Unix Timestamp' },
    ]
  },
  {
    name: 'Documentation',
    icon: '📝',
    tools: [
      { id: 'lorem-ipsum', name: 'Lorem Ipsum' },
    ]
  },
  {
    name: 'Testing & QA',
    icon: '🧪',
    tools: [
      { id: 'email-validator', name: 'Email Validator' },
    ]
  },
];

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedTool, setSelectedTool] = useState('password-generator');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    setDarkMode(!darkMode);
    if (!darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const filteredCategories = CATEGORIES.map(cat => ({
    ...cat,
    tools: cat.tools.filter(tool =>
      tool.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(cat => cat.tools.length > 0);

  return (
    <div className="app-container">
      <Toaster position="top-right" />
      
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <div className="logo-section">
            <div className="logo-icon">⚡</div>
            {sidebarOpen && <h1 className="logo-text">IT Toolkit</h1>}
          </div>
        </div>

        {sidebarOpen && (
          <div className="search-section">
            <div className="search-input-wrapper">
              <Search className="search-icon" size={16} />
              <Input
                data-testid="search-tools-input"
                placeholder="Search tools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>
          </div>
        )}

        <nav className="nav-section">
          {filteredCategories.map((category) => (
            <div key={category.name} className="category-group">
              {sidebarOpen && (
                <div className="category-header">
                  <span className="category-icon">{category.icon}</span>
                  <span className="category-name">{category.name}</span>
                </div>
              )}
              <div className="tools-list">
                {category.tools.map((tool) => (
                  <button
                    key={tool.id}
                    data-testid={`tool-${tool.id}`}
                    onClick={() => setSelectedTool(tool.id)}
                    className={`tool-button ${selectedTool === tool.id ? 'active' : ''}`}
                    title={tool.name}
                  >
                    {sidebarOpen ? tool.name : category.icon}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="top-header">
          <Button
            data-testid="toggle-sidebar-btn"
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="sidebar-toggle"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </Button>
          
          <Button
            data-testid="toggle-theme-btn"
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="theme-toggle"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </Button>
        </header>

        <div className="content-area">
          <ToolContent toolId={selectedTool} />
        </div>
      </main>
    </div>
  );
}

function ToolContent({ toolId }) {
  switch (toolId) {
    case 'password-generator':
      return <PasswordGenerator />;
    case 'hash-generator':
      return <HashGenerator />;
    case 'password-strength':
      return <PasswordStrength />;
    case 'bcrypt':
      return <BcryptTool />;
    case 'ip-tools':
      return <IPTools />;
    case 'cidr-calculator':
      return <CIDRCalculator />;
    case 'json-validator':
      return <JSONValidator />;
    case 'text-case':
      return <TextCase />;
    case 'base64':
      return <Base64Tool />;
    case 'url-encode':
      return <URLEncodeTool />;
    case 'number-converter':
      return <NumberConverter />;
    case 'linux-permissions':
      return <LinuxPermissions />;
    case 'jwt-decoder':
      return <JWTDecoder />;
    case 'api-key-generator':
      return <APIKeyGenerator />;
    case 'uuid-generator':
      return <UUIDGenerator />;
    case 'unix-timestamp':
      return <UnixTimestamp />;
    case 'lorem-ipsum':
      return <LoremIpsum />;
    case 'email-validator':
      return <EmailValidator />;
    default:
      return <div>Select a tool from the sidebar</div>;
  }
}

// Tool Components
function PasswordGenerator() {
  const [length, setLength] = useState([16]);
  const [options, setOptions] = useState({
    include_uppercase: true,
    include_lowercase: true,
    include_numbers: true,
    include_symbols: true,
    exclude_ambiguous: false,
  });
  const [result, setResult] = useState('');
  const [strength, setStrength] = useState('');
  const [entropy, setEntropy] = useState(0);

  const generate = async () => {
    try {
      const response = await axios.post(`${API}/tools/password-generator`, {
        length: length[0],
        ...options,
      });
      setResult(response.data.password);
      setStrength(response.data.strength);
      setEntropy(response.data.entropy);
      toast.success('Password generated!');
    } catch (error) {
      toast.error('Failed to generate password');
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    toast.success('Copied to clipboard!');
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">Password Generator</h2>
      <p className="tool-description">Generate secure passwords with customizable options</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>Length: {length[0]}</Label>
          <Slider
            data-testid="password-length-slider"
            value={length}
            onValueChange={setLength}
            min={4}
            max={128}
            step={1}
            className="slider"
          />
        </div>

        <div className="options-grid">
          <div className="option-item">
            <Switch
              data-testid="uppercase-switch"
              checked={options.include_uppercase}
              onCheckedChange={(checked) => setOptions({ ...options, include_uppercase: checked })}
            />
            <Label>Uppercase (A-Z)</Label>
          </div>
          <div className="option-item">
            <Switch
              data-testid="lowercase-switch"
              checked={options.include_lowercase}
              onCheckedChange={(checked) => setOptions({ ...options, include_lowercase: checked })}
            />
            <Label>Lowercase (a-z)</Label>
          </div>
          <div className="option-item">
            <Switch
              data-testid="numbers-switch"
              checked={options.include_numbers}
              onCheckedChange={(checked) => setOptions({ ...options, include_numbers: checked })}
            />
            <Label>Numbers (0-9)</Label>
          </div>
          <div className="option-item">
            <Switch
              data-testid="symbols-switch"
              checked={options.include_symbols}
              onCheckedChange={(checked) => setOptions({ ...options, include_symbols: checked })}
            />
            <Label>Symbols (!@#$)</Label>
          </div>
          <div className="option-item">
            <Switch
              data-testid="ambiguous-switch"
              checked={options.exclude_ambiguous}
              onCheckedChange={(checked) => setOptions({ ...options, exclude_ambiguous: checked })}
            />
            <Label>Exclude Ambiguous</Label>
          </div>
        </div>

        <Button data-testid="generate-password-btn" onClick={generate} className="action-button">
          Generate Password
        </Button>

        {result && (
          <div className="result-section">
            <div className="result-box">
              <code data-testid="generated-password" className="result-text">{result}</code>
              <Button data-testid="copy-password-btn" onClick={copyToClipboard} variant="outline" size="sm">
                Copy
              </Button>
            </div>
            <div className="meta-info">
              <span>Strength: <strong data-testid="password-strength">{strength}</strong></span>
              <span>Entropy: <strong>{entropy} bits</strong></span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function HashGenerator() {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);

  const generate = async () => {
    try {
      const response = await axios.post(`${API}/tools/hash-generator`, { text });
      setResult(response.data);
      toast.success('Hashes generated!');
    } catch (error) {
      toast.error('Failed to generate hashes');
    }
  };

  const copyHash = (hash) => {
    navigator.clipboard.writeText(hash);
    toast.success('Hash copied!');
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">Hash Generator</h2>
      <p className="tool-description">Generate MD5, SHA-1, SHA-256, and SHA-512 hashes</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>Input Text</Label>
          <Textarea
            data-testid="hash-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter text to hash..."
            rows={4}
          />
        </div>

        <Button data-testid="generate-hash-btn" onClick={generate} className="action-button">
          Generate Hashes
        </Button>

        {result && (
          <div className="result-section">
            {['md5', 'sha1', 'sha256', 'sha512'].map((algo) => (
              <div key={algo} className="result-row">
                <Label className="algo-label">{algo.toUpperCase()}</Label>
                <div className="result-box">
                  <code data-testid={`hash-${algo}`} className="result-text">{result[algo]}</code>
                  <Button onClick={() => copyHash(result[algo])} variant="outline" size="sm">
                    Copy
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PasswordStrength() {
  const [password, setPassword] = useState('');
  const [result, setResult] = useState(null);

  const check = async () => {
    if (!password) {
      toast.error('Please enter a password');
      return;
    }
    try {
      const response = await axios.post(`${API}/tools/password-strength`, { password });
      setResult(response.data);
    } catch (error) {
      toast.error('Failed to check password strength');
    }
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">Password Strength Checker</h2>
      <p className="tool-description">Analyze password complexity and security</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>Password</Label>
          <Input
            data-testid="password-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password to check..."
          />
        </div>

        <Button data-testid="check-strength-btn" onClick={check} className="action-button">
          Check Strength
        </Button>

        {result && (
          <div className="result-section">
            <div className="strength-meter">
              <div className="strength-info">
                <span>Strength:</span>
                <span data-testid="strength-level" className={`strength-badge strength-${result.score}`}>
                  {result.strength}
                </span>
              </div>
              <div className="strength-bar">
                <div className={`strength-fill strength-${result.score}`} style={{ width: `${(result.score / 4) * 100}%` }} />
              </div>
            </div>
            <div className="meta-info">
              <span>Entropy: <strong>{result.entropy} bits</strong></span>
              <span>Crack Time: <strong>{result.crack_time}</strong></span>
            </div>
            {result.suggestions.length > 0 && (
              <div className="suggestions">
                <Label>Suggestions:</Label>
                <ul>
                  {result.suggestions.map((suggestion, idx) => (
                    <li key={idx}>{suggestion}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function BcryptTool() {
  const [mode, setMode] = useState('hash');
  const [password, setPassword] = useState('');
  const [hash, setHash] = useState('');
  const [rounds, setRounds] = useState([12]);
  const [result, setResult] = useState('');

  const process = async () => {
    try {
      if (mode === 'hash') {
        const response = await axios.post(`${API}/tools/bcrypt-hash`, {
          password,
          rounds: rounds[0],
        });
        setResult(response.data.hash);
        toast.success('Hash generated!');
      } else {
        const response = await axios.post(`${API}/tools/bcrypt-verify`, {
          password,
          hash,
        });
        setResult(response.data.valid ? 'Valid ✓' : 'Invalid ✗');
        toast.success('Verification complete!');
      }
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">Bcrypt Hash Tool</h2>
      <p className="tool-description">Generate and verify bcrypt password hashes</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>Mode</Label>
          <Select data-testid="bcrypt-mode-select" value={mode} onValueChange={setMode}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="hash">Generate Hash</SelectItem>
              <SelectItem value="verify">Verify Hash</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="form-group">
          <Label>Password</Label>
          <Input
            data-testid="bcrypt-password-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password..."
          />
        </div>

        {mode === 'hash' && (
          <div className="form-group">
            <Label>Rounds: {rounds[0]}</Label>
            <Slider
              value={rounds}
              onValueChange={setRounds}
              min={4}
              max={20}
              step={1}
              className="slider"
            />
          </div>
        )}

        {mode === 'verify' && (
          <div className="form-group">
            <Label>Hash to Verify</Label>
            <Input
              data-testid="bcrypt-hash-input"
              value={hash}
              onChange={(e) => setHash(e.target.value)}
              placeholder="Enter bcrypt hash..."
            />
          </div>
        )}

        <Button data-testid="bcrypt-process-btn" onClick={process} className="action-button">
          {mode === 'hash' ? 'Generate Hash' : 'Verify'}
        </Button>

        {result && (
          <div className="result-section">
            <div className="result-box">
              <code data-testid="bcrypt-result" className="result-text">{result}</code>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function IPTools() {
  const [ip, setIp] = useState('');
  const [result, setResult] = useState(null);

  const analyze = async () => {
    try {
      const response = await axios.post(`${API}/tools/ip-tools`, { ip });
      setResult(response.data);
      toast.success('IP analyzed!');
    } catch (error) {
      toast.error('Invalid IP address');
    }
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">IP Address Tools</h2>
      <p className="tool-description">Analyze and convert IP addresses</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>IP Address</Label>
          <Input
            data-testid="ip-input"
            value={ip}
            onChange={(e) => setIp(e.target.value)}
            placeholder="e.g., 192.168.1.1 or 2001:db8::1"
          />
        </div>

        <Button data-testid="analyze-ip-btn" onClick={analyze} className="action-button">
          Analyze IP
        </Button>

        {result && (
          <div className="result-section">
            <div className="info-grid">
              <div className="info-item">
                <Label>IP Address</Label>
                <span data-testid="ip-address">{result.ip}</span>
              </div>
              <div className="info-item">
                <Label>Version</Label>
                <span>{result.version}</span>
              </div>
              <div className="info-item">
                <Label>Type</Label>
                <span>
                  {result.is_private && 'Private '}
                  {result.is_loopback && 'Loopback '}
                  {result.is_multicast && 'Multicast '}
                  {!result.is_private && !result.is_loopback && !result.is_multicast && 'Public'}
                </span>
              </div>
              <div className="info-item">
                <Label>Binary</Label>
                <code className="code-text">{result.binary}</code>
              </div>
              <div className="info-item">
                <Label>Hexadecimal</Label>
                <code className="code-text">{result.hex}</code>
              </div>
              {result.reverse_dns && (
                <div className="info-item">
                  <Label>Reverse DNS</Label>
                  <span>{result.reverse_dns}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CIDRCalculator() {
  const [cidr, setCidr] = useState('');
  const [result, setResult] = useState(null);

  const calculate = async () => {
    try {
      const response = await axios.post(`${API}/tools/cidr-calculator`, { cidr });
      setResult(response.data);
      toast.success('CIDR calculated!');
    } catch (error) {
      toast.error('Invalid CIDR notation');
    }
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">CIDR Calculator</h2>
      <p className="tool-description">Calculate subnet information from CIDR notation</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>CIDR Notation</Label>
          <Input
            data-testid="cidr-input"
            value={cidr}
            onChange={(e) => setCidr(e.target.value)}
            placeholder="e.g., 192.168.1.0/24"
          />
        </div>

        <Button data-testid="calculate-cidr-btn" onClick={calculate} className="action-button">
          Calculate
        </Button>

        {result && (
          <div className="result-section">
            <div className="info-grid">
              <div className="info-item">
                <Label>Network Address</Label>
                <span data-testid="network-address">{result.network}</span>
              </div>
              <div className="info-item">
                <Label>Broadcast Address</Label>
                <span>{result.broadcast}</span>
              </div>
              <div className="info-item">
                <Label>Netmask</Label>
                <span>{result.netmask}</span>
              </div>
              <div className="info-item">
                <Label>Total Hosts</Label>
                <span>{result.total_hosts}</span>
              </div>
              <div className="info-item">
                <Label>Usable Hosts</Label>
                <span>{result.usable_hosts}</span>
              </div>
              <div className="info-item">
                <Label>First Host</Label>
                <span>{result.first_host}</span>
              </div>
              <div className="info-item">
                <Label>Last Host</Label>
                <span>{result.last_host}</span>
              </div>
              <div className="info-item">
                <Label>CIDR Notation</Label>
                <span>{result.cidr_notation}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function JSONValidator() {
  const [json, setJson] = useState('');
  const [operation, setOperation] = useState('format');
  const [result, setResult] = useState(null);

  const process = async () => {
    try {
      const response = await axios.post(`${API}/tools/json-validator`, {
        json_text: json,
        operation,
      });
      setResult(response.data);
      if (response.data.valid) {
        toast.success('JSON is valid!');
      } else {
        toast.error('Invalid JSON');
      }
    } catch (error) {
      toast.error('Processing failed');
    }
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">JSON Formatter & Validator</h2>
      <p className="tool-description">Format, minify, and validate JSON</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>Operation</Label>
          <Select data-testid="json-operation-select" value={operation} onValueChange={setOperation}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="validate">Validate</SelectItem>
              <SelectItem value="format">Format (Pretty)</SelectItem>
              <SelectItem value="minify">Minify</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="form-group">
          <Label>JSON Input</Label>
          <Textarea
            data-testid="json-input"
            value={json}
            onChange={(e) => setJson(e.target.value)}
            placeholder='{ "key": "value" }'
            rows={8}
          />
        </div>

        <Button data-testid="process-json-btn" onClick={process} className="action-button">
          Process JSON
        </Button>

        {result && (
          <div className="result-section">
            {result.valid ? (
              result.formatted && (
                <div className="form-group">
                  <Label>Result</Label>
                  <Textarea
                    data-testid="json-result"
                    value={result.formatted}
                    readOnly
                    rows={12}
                  />
                </div>
              )
            ) : (
              <div className="error-box">
                <strong>Error:</strong> {result.error}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function TextCase() {
  const [text, setText] = useState('');
  const [caseType, setCaseType] = useState('lower');
  const [result, setResult] = useState('');

  const convert = async () => {
    try {
      const response = await axios.post(`${API}/tools/text-case`, {
        text,
        case_type: caseType,
      });
      setResult(response.data.result);
      toast.success('Text converted!');
    } catch (error) {
      toast.error('Conversion failed');
    }
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">Text Case Converter</h2>
      <p className="tool-description">Convert text between different cases</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>Case Type</Label>
          <Select data-testid="case-type-select" value={caseType} onValueChange={setCaseType}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="lower">lowercase</SelectItem>
              <SelectItem value="upper">UPPERCASE</SelectItem>
              <SelectItem value="title">Title Case</SelectItem>
              <SelectItem value="camel">camelCase</SelectItem>
              <SelectItem value="pascal">PascalCase</SelectItem>
              <SelectItem value="snake">snake_case</SelectItem>
              <SelectItem value="kebab">kebab-case</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="form-group">
          <Label>Input Text</Label>
          <Textarea
            data-testid="text-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter text to convert..."
            rows={4}
          />
        </div>

        <Button data-testid="convert-text-btn" onClick={convert} className="action-button">
          Convert Text
        </Button>

        {result && (
          <div className="result-section">
            <div className="form-group">
              <Label>Result</Label>
              <Textarea data-testid="text-result" value={result} readOnly rows={4} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Base64Tool() {
  const [text, setText] = useState('');
  const [operation, setOperation] = useState('encode');
  const [result, setResult] = useState('');

  const process = async () => {
    try {
      const response = await axios.post(`${API}/tools/base64`, {
        text,
        operation,
      });
      setResult(response.data.result);
      toast.success(`Base64 ${operation}d!`);
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">Base64 Encoder/Decoder</h2>
      <p className="tool-description">Encode and decode Base64 strings</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>Operation</Label>
          <Select data-testid="base64-operation-select" value={operation} onValueChange={setOperation}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="encode">Encode</SelectItem>
              <SelectItem value="decode">Decode</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="form-group">
          <Label>Input</Label>
          <Textarea
            data-testid="base64-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={operation === 'encode' ? 'Plain text' : 'Base64 encoded text'}
            rows={6}
          />
        </div>

        <Button data-testid="process-base64-btn" onClick={process} className="action-button">
          {operation === 'encode' ? 'Encode' : 'Decode'}
        </Button>

        {result && (
          <div className="result-section">
            <div className="form-group">
              <Label>Result</Label>
              <Textarea data-testid="base64-result" value={result} readOnly rows={6} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function URLEncodeTool() {
  const [text, setText] = useState('');
  const [operation, setOperation] = useState('encode');
  const [result, setResult] = useState('');

  const process = async () => {
    try {
      const response = await axios.post(`${API}/tools/url-encode`, {
        text,
        operation,
      });
      setResult(response.data.result);
      toast.success(`URL ${operation}d!`);
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">URL Encoder/Decoder</h2>
      <p className="tool-description">Encode and decode URL strings</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>Operation</Label>
          <Select data-testid="url-operation-select" value={operation} onValueChange={setOperation}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="encode">Encode</SelectItem>
              <SelectItem value="decode">Decode</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="form-group">
          <Label>Input</Label>
          <Textarea
            data-testid="url-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={operation === 'encode' ? 'Plain URL' : 'Encoded URL'}
            rows={4}
          />
        </div>

        <Button data-testid="process-url-btn" onClick={process} className="action-button">
          {operation === 'encode' ? 'Encode' : 'Decode'}
        </Button>

        {result && (
          <div className="result-section">
            <div className="form-group">
              <Label>Result</Label>
              <Textarea data-testid="url-result" value={result} readOnly rows={4} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function NumberConverter() {
  const [value, setValue] = useState('');
  const [fromBase, setFromBase] = useState('10');
  const [toBase, setToBase] = useState('2');
  const [result, setResult] = useState(null);

  const convert = async () => {
    try {
      const response = await axios.post(`${API}/tools/number-converter`, {
        value,
        from_base: parseInt(fromBase),
        to_base: parseInt(toBase),
      });
      setResult(response.data);
      toast.success('Number converted!');
    } catch (error) {
      toast.error('Conversion failed');
    }
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">Number Base Converter</h2>
      <p className="tool-description">Convert numbers between different bases (2-36)</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>Input Value</Label>
          <Input
            data-testid="number-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Enter number..."
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <Label>From Base</Label>
            <Select data-testid="from-base-select" value={fromBase} onValueChange={setFromBase}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2">Binary (2)</SelectItem>
                <SelectItem value="8">Octal (8)</SelectItem>
                <SelectItem value="10">Decimal (10)</SelectItem>
                <SelectItem value="16">Hexadecimal (16)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="form-group">
            <Label>To Base</Label>
            <Select data-testid="to-base-select" value={toBase} onValueChange={setToBase}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2">Binary (2)</SelectItem>
                <SelectItem value="8">Octal (8)</SelectItem>
                <SelectItem value="10">Decimal (10)</SelectItem>
                <SelectItem value="16">Hexadecimal (16)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button data-testid="convert-number-btn" onClick={convert} className="action-button">
          Convert Number
        </Button>

        {result && (
          <div className="result-section">
            <div className="info-grid">
              <div className="info-item">
                <Label>Result</Label>
                <span data-testid="number-result" className="result-text">{result.result}</span>
              </div>
              <div className="info-item">
                <Label>Decimal Value</Label>
                <span>{result.decimal_value}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function LinuxPermissions() {
  const [octal, setOctal] = useState('');
  const [result, setResult] = useState(null);

  const calculate = async () => {
    try {
      const response = await axios.post(`${API}/tools/linux-permissions`, {
        octal,
      });
      setResult(response.data);
      toast.success('Permissions calculated!');
    } catch (error) {
      toast.error('Invalid permission value');
    }
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">Linux Permission Calculator</h2>
      <p className="tool-description">Convert between octal and symbolic permissions</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>Octal Permission (e.g., 755)</Label>
          <Input
            data-testid="permission-input"
            value={octal}
            onChange={(e) => setOctal(e.target.value)}
            placeholder="755"
            maxLength={3}
          />
        </div>

        <Button data-testid="calculate-permission-btn" onClick={calculate} className="action-button">
          Calculate
        </Button>

        {result && (
          <div className="result-section">
            <div className="info-item">
              <Label>Symbolic</Label>
              <code data-testid="permission-symbolic" className="result-text">{result.symbolic}</code>
            </div>

            <div className="permissions-grid">
              <div className="perm-section">
                <Label>Owner</Label>
                <div className="perm-badges">
                  <span className={result.owner.read ? 'badge-active' : 'badge-inactive'}>Read</span>
                  <span className={result.owner.write ? 'badge-active' : 'badge-inactive'}>Write</span>
                  <span className={result.owner.execute ? 'badge-active' : 'badge-inactive'}>Execute</span>
                </div>
              </div>
              <div className="perm-section">
                <Label>Group</Label>
                <div className="perm-badges">
                  <span className={result.group.read ? 'badge-active' : 'badge-inactive'}>Read</span>
                  <span className={result.group.write ? 'badge-active' : 'badge-inactive'}>Write</span>
                  <span className={result.group.execute ? 'badge-active' : 'badge-inactive'}>Execute</span>
                </div>
              </div>
              <div className="perm-section">
                <Label>Others</Label>
                <div className="perm-badges">
                  <span className={result.others.read ? 'badge-active' : 'badge-inactive'}>Read</span>
                  <span className={result.others.write ? 'badge-active' : 'badge-inactive'}>Write</span>
                  <span className={result.others.execute ? 'badge-active' : 'badge-inactive'}>Execute</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function JWTDecoder() {
  const [token, setToken] = useState('');
  const [result, setResult] = useState(null);

  const decode = async () => {
    try {
      const response = await axios.post(`${API}/tools/jwt-decoder`, { token });
      setResult(response.data);
      toast.success('JWT decoded!');
    } catch (error) {
      toast.error('Invalid JWT token');
    }
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">JWT Decoder</h2>
      <p className="tool-description">Decode and inspect JWT tokens</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>JWT Token</Label>
          <Textarea
            data-testid="jwt-input"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste JWT token here..."
            rows={4}
          />
        </div>

        <Button data-testid="decode-jwt-btn" onClick={decode} className="action-button">
          Decode Token
        </Button>

        {result && (
          <div className="result-section">
            <div className="form-group">
              <Label>Header</Label>
              <Textarea
                data-testid="jwt-header"
                value={JSON.stringify(result.header, null, 2)}
                readOnly
                rows={4}
              />
            </div>
            <div className="form-group">
              <Label>Payload</Label>
              <Textarea
                data-testid="jwt-payload"
                value={JSON.stringify(result.payload, null, 2)}
                readOnly
                rows={8}
              />
            </div>
            <div className="meta-info">
              <span>Signature: <code>{result.signature.substring(0, 20)}...</code></span>
              <span className={result.is_expired ? 'text-error' : 'text-success'}>
                {result.is_expired ? 'Expired ✗' : 'Valid ✓'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function APIKeyGenerator() {
  const [length, setLength] = useState([32]);
  const [prefix, setPrefix] = useState('');
  const [result, setResult] = useState('');

  const generate = async () => {
    try {
      const response = await axios.post(`${API}/tools/api-key-generator`, {
        length: length[0],
        prefix: prefix || undefined,
      });
      setResult(response.data.api_key);
      toast.success('API key generated!');
    } catch (error) {
      toast.error('Generation failed');
    }
  };

  const copyKey = () => {
    navigator.clipboard.writeText(result);
    toast.success('API key copied!');
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">API Key Generator</h2>
      <p className="tool-description">Generate secure API keys</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>Key Length: {length[0]}</Label>
          <Slider
            data-testid="api-key-length-slider"
            value={length}
            onValueChange={setLength}
            min={16}
            max={128}
            step={1}
            className="slider"
          />
        </div>

        <div className="form-group">
          <Label>Prefix (optional)</Label>
          <Input
            data-testid="api-key-prefix-input"
            value={prefix}
            onChange={(e) => setPrefix(e.target.value)}
            placeholder="e.g., sk or api"
          />
        </div>

        <Button data-testid="generate-api-key-btn" onClick={generate} className="action-button">
          Generate API Key
        </Button>

        {result && (
          <div className="result-section">
            <div className="result-box">
              <code data-testid="api-key-result" className="result-text">{result}</code>
              <Button onClick={copyKey} variant="outline" size="sm">
                Copy
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function UUIDGenerator() {
  const [count, setCount] = useState([1]);
  const [result, setResult] = useState([]);

  const generate = async () => {
    try {
      const response = await axios.post(`${API}/tools/uuid-generator`, {
        version: 4,
        count: count[0],
      });
      setResult(response.data.uuids);
      toast.success('UUIDs generated!');
    } catch (error) {
      toast.error('Generation failed');
    }
  };

  const copyUUID = (uuid) => {
    navigator.clipboard.writeText(uuid);
    toast.success('UUID copied!');
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">UUID Generator</h2>
      <p className="tool-description">Generate version 4 UUIDs</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>Count: {count[0]}</Label>
          <Slider
            data-testid="uuid-count-slider"
            value={count}
            onValueChange={setCount}
            min={1}
            max={20}
            step={1}
            className="slider"
          />
        </div>

        <Button data-testid="generate-uuid-btn" onClick={generate} className="action-button">
          Generate UUIDs
        </Button>

        {result.length > 0 && (
          <div className="result-section">
            {result.map((uuid, idx) => (
              <div key={idx} className="result-box">
                <code data-testid={`uuid-${idx}`} className="result-text">{uuid}</code>
                <Button onClick={() => copyUUID(uuid)} variant="outline" size="sm">
                  Copy
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function UnixTimestamp() {
  const [operation, setOperation] = useState('to_date');
  const [timestamp, setTimestamp] = useState('');
  const [datetime, setDatetime] = useState('');
  const [result, setResult] = useState(null);

  const convert = async () => {
    try {
      const response = await axios.post(`${API}/tools/unix-timestamp`, {
        operation,
        timestamp: timestamp ? parseInt(timestamp) : undefined,
        datetime_str: datetime || undefined,
      });
      setResult(response.data);
      toast.success('Conversion complete!');
    } catch (error) {
      toast.error('Conversion failed');
    }
  };

  const useNow = () => {
    const now = Math.floor(Date.now() / 1000);
    setTimestamp(now.toString());
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">Unix Timestamp Converter</h2>
      <p className="tool-description">Convert between Unix timestamps and dates</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>Operation</Label>
          <Select data-testid="timestamp-operation-select" value={operation} onValueChange={setOperation}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="to_date">Timestamp to Date</SelectItem>
              <SelectItem value="to_timestamp">Date to Timestamp</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {operation === 'to_date' ? (
          <div className="form-group">
            <Label>Unix Timestamp</Label>
            <div className="input-with-button">
              <Input
                data-testid="timestamp-input"
                value={timestamp}
                onChange={(e) => setTimestamp(e.target.value)}
                placeholder="e.g., 1609459200"
              />
              <Button onClick={useNow} variant="outline" size="sm">
                Use Now
              </Button>
            </div>
          </div>
        ) : (
          <div className="form-group">
            <Label>Date/Time (ISO format)</Label>
            <Input
              data-testid="datetime-input"
              value={datetime}
              onChange={(e) => setDatetime(e.target.value)}
              placeholder="2024-01-01T00:00:00Z"
            />
          </div>
        )}

        <Button data-testid="convert-timestamp-btn" onClick={convert} className="action-button">
          Convert
        </Button>

        {result && (
          <div className="result-section">
            <div className="info-grid">
              {result.timestamp && (
                <div className="info-item">
                  <Label>Unix Timestamp</Label>
                  <span data-testid="result-timestamp">{result.timestamp}</span>
                </div>
              )}
              {result.datetime && (
                <div className="info-item">
                  <Label>Date/Time</Label>
                  <span data-testid="result-datetime">{result.datetime}</span>
                </div>
              )}
              {result.iso_format && (
                <div className="info-item">
                  <Label>ISO Format</Label>
                  <span>{result.iso_format}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function LoremIpsum() {
  const [count, setCount] = useState([5]);
  const [unit, setUnit] = useState('paragraphs');
  const [result, setResult] = useState('');

  const generate = async () => {
    try {
      const response = await axios.post(`${API}/tools/lorem-ipsum`, {
        count: count[0],
        unit,
      });
      setResult(response.data.text);
      toast.success('Lorem ipsum generated!');
    } catch (error) {
      toast.error('Generation failed');
    }
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">Lorem Ipsum Generator</h2>
      <p className="tool-description">Generate placeholder text</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>Unit Type</Label>
          <Select data-testid="lorem-unit-select" value={unit} onValueChange={setUnit}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="words">Words</SelectItem>
              <SelectItem value="sentences">Sentences</SelectItem>
              <SelectItem value="paragraphs">Paragraphs</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="form-group">
          <Label>Count: {count[0]}</Label>
          <Slider
            data-testid="lorem-count-slider"
            value={count}
            onValueChange={setCount}
            min={1}
            max={100}
            step={1}
            className="slider"
          />
        </div>

        <Button data-testid="generate-lorem-btn" onClick={generate} className="action-button">
          Generate Lorem Ipsum
        </Button>

        {result && (
          <div className="result-section">
            <div className="form-group">
              <Label>Generated Text</Label>
              <Textarea data-testid="lorem-result" value={result} readOnly rows={12} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function EmailValidator() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);

  const validate = async () => {
    try {
      const response = await axios.post(`${API}/tools/email-validator`, { email });
      setResult(response.data);
      if (response.data.valid) {
        toast.success('Email is valid!');
      } else {
        toast.error('Invalid email address');
      }
    } catch (error) {
      toast.error('Validation failed');
    }
  };

  return (
    <div className="tool-container">
      <h2 className="tool-title">Email Validator</h2>
      <p className="tool-description">Validate email addresses</p>

      <div className="tool-form">
        <div className="form-group">
          <Label>Email Address</Label>
          <Input
            data-testid="email-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@domain.com"
          />
        </div>

        <Button data-testid="validate-email-btn" onClick={validate} className="action-button">
          Validate Email
        </Button>

        {result && (
          <div className="result-section">
            <div className="info-grid">
              <div className="info-item">
                <Label>Status</Label>
                <span data-testid="email-valid" className={result.valid ? 'text-success' : 'text-error'}>
                  {result.valid ? 'Valid ✓' : 'Invalid ✗'}
                </span>
              </div>
              {result.domain && (
                <div className="info-item">
                  <Label>Domain</Label>
                  <span>{result.domain}</span>
                </div>
              )}
              {result.valid && (
                <div className="info-item">
                  <Label>Disposable Email</Label>
                  <span className={result.is_disposable ? 'text-warning' : 'text-success'}>
                    {result.is_disposable ? 'Yes ⚠' : 'No ✓'}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
