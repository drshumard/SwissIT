import { useState, useEffect } from 'react';
import '@/App.css';
import axios from 'axios';
import { Moon, Sun } from 'lucide-react';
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

function App() {
  const [darkMode, setDarkMode] = useState(false);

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

  return (
    <div className="app-wrapper">
      <Toaster position="top-right" />
      
      {/* Header with glassmorphism */}
      <header className="main-header">
        <div className="header-content">
          <div className="logo-area">
            <span className="logo-icon">⚡</span>
            <h1 className="logo-title">IT Toolkit</h1>
          </div>
          
          <button
            data-testid="toggle-theme-btn"
            onClick={toggleTheme}
            className="theme-btn"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-container">
        <div className="intro-section">
          <h2 className="intro-title">Professional IT Utilities</h2>
          <p className="intro-description">
            A comprehensive collection of tools for developers, system administrators, and IT professionals.
            All tools are ready to use below.
          </p>
        </div>

        <div className="tools-grid">
          <PasswordGenerator />
          <HashGenerator />
          <PasswordStrength />
          <BcryptTool />
          <IPTools />
          <CIDRCalculator />
          <JSONValidator />
          <TextCase />
          <Base64Tool />
          <URLEncodeTool />
          <NumberConverter />
          <LinuxPermissions />
          <JWTDecoder />
          <APIKeyGenerator />
          <UUIDGenerator />
          <UnixTimestamp />
          <LoremIpsum />
          <EmailValidator />
        </div>
      </main>
    </div>
  );
}

// ========== TOOL COMPONENTS ==========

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
    toast.success('Copied!');
  };

  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">🔐</div>
        <h3 className="tool-card-title">Password Generator</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>Length: {length[0]}</Label>
          <div className="slider-container">
            <Slider
              value={length}
              onValueChange={setLength}
              min={4}
              max={128}
              step={1}
              className="slider"
            />
          </div>
        </div>

        <div className="options-grid">
          <div className="switch-container">
            <Switch
              checked={options.include_uppercase}
              onCheckedChange={(checked) => setOptions({ ...options, include_uppercase: checked })}
            />
            <Label>Uppercase</Label>
          </div>
          <div className="switch-container">
            <Switch
              checked={options.include_lowercase}
              onCheckedChange={(checked) => setOptions({ ...options, include_lowercase: checked })}
            />
            <Label>Lowercase</Label>
          </div>
          <div className="switch-container">
            <Switch
              checked={options.include_numbers}
              onCheckedChange={(checked) => setOptions({ ...options, include_numbers: checked })}
            />
            <Label>Numbers</Label>
          </div>
          <div className="switch-container">
            <Switch
              checked={options.include_symbols}
              onCheckedChange={(checked) => setOptions({ ...options, include_symbols: checked })}
            />
            <Label>Symbols</Label>
          </div>
        </div>

        <button onClick={generate} className="glass-button glass-button-primary">
          Generate Password
        </button>

        {result && (
          <div className="result-section">
            <div className="result-box">
              <code className="result-text">{result}</code>
              <button onClick={copyToClipboard} className="copy-button">Copy</button>
            </div>
            <div className="meta-info">
              <span>Strength: <strong>{strength}</strong></span>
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
    if (!text) {
      toast.error('Please enter text to hash');
      return;
    }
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
    toast.success('Copied!');
  };

  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">🔐</div>
        <h3 className="tool-card-title">Hash Generator</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>Input Text</Label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter text to hash..."
            className="glass-textarea"
            rows={3}
          />
        </div>

        <button onClick={generate} className="glass-button glass-button-primary">
          Generate Hashes
        </button>

        {result && (
          <div className="result-section">
            {['md5', 'sha1', 'sha256', 'sha512'].map((algo) => (
              <div key={algo}>
                <div className="result-label">{algo.toUpperCase()}</div>
                <div className="result-box">
                  <code className="result-text">{result[algo]}</code>
                  <button onClick={() => copyHash(result[algo])} className="copy-button">Copy</button>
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
      toast.error('Failed to check password');
    }
  };

  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">🔐</div>
        <h3 className="tool-card-title">Password Strength</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>Password</Label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password..."
            className="glass-input"
          />
        </div>

        <button onClick={check} className="glass-button glass-button-primary">
          Check Strength
        </button>

        {result && (
          <div className="result-section">
            <div className="meta-info">
              <span>Strength: <strong className={`status-badge status-${result.score < 2 ? 'warning' : result.score < 4 ? 'info' : 'success'}`}>{result.strength}</strong></span>
              <span>Entropy: <strong>{result.entropy} bits</strong></span>
              <span>Crack Time: <strong>{result.crack_time}</strong></span>
            </div>
            {result.suggestions.length > 0 && (
              <div>
                <Label>Suggestions:</Label>
                <ul style={{ paddingLeft: '1.5rem', fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginTop: '0.5rem' }}>
                  {result.suggestions.map((s, i) => <li key={i}>{s}</li>)}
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
    if (!password) {
      toast.error('Please enter a password');
      return;
    }
    try {
      if (mode === 'hash') {
        const response = await axios.post(`${API}/tools/bcrypt-hash`, { password, rounds: rounds[0] });
        setResult(response.data.hash);
        toast.success('Hash generated!');
      } else {
        if (!hash) {
          toast.error('Please enter hash to verify');
          return;
        }
        const response = await axios.post(`${API}/tools/bcrypt-verify`, { password, hash });
        setResult(response.data.valid ? 'Valid ✓' : 'Invalid ✗');
        toast.success('Verification complete!');
      }
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">🔐</div>
        <h3 className="tool-card-title">Bcrypt Hash</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>Mode</Label>
          <Select value={mode} onValueChange={setMode}>
            <SelectTrigger className="glass-select">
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
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="glass-input"
          />
        </div>

        {mode === 'hash' && (
          <div className="form-group">
            <Label>Rounds: {rounds[0]}</Label>
            <div className="slider-container">
              <Slider value={rounds} onValueChange={setRounds} min={4} max={20} className="slider" />
            </div>
          </div>
        )}

        {mode === 'verify' && (
          <div className="form-group">
            <Label>Hash to Verify</Label>
            <input
              value={hash}
              onChange={(e) => setHash(e.target.value)}
              className="glass-input"
            />
          </div>
        )}

        <button onClick={process} className="glass-button glass-button-primary">
          {mode === 'hash' ? 'Generate' : 'Verify'}
        </button>

        {result && (
          <div className="result-section">
            <div className="result-box">
              <code className="result-text">{result}</code>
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
    if (!ip) {
      toast.error('Please enter an IP address');
      return;
    }
    try {
      const response = await axios.post(`${API}/tools/ip-tools`, { ip });
      setResult(response.data);
      toast.success('IP analyzed!');
    } catch (error) {
      toast.error('Invalid IP address');
    }
  };

  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">🌐</div>
        <h3 className="tool-card-title">IP Address Tools</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>IP Address</Label>
          <input
            value={ip}
            onChange={(e) => setIp(e.target.value)}
            placeholder="e.g., 192.168.1.1"
            className="glass-input"
          />
        </div>

        <button onClick={analyze} className="glass-button glass-button-primary">
          Analyze IP
        </button>

        {result && (
          <div className="info-grid">
            <div className="info-item">
              <div className="info-item-label">IP</div>
              <div className="info-item-value">{result.ip}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Version</div>
              <div className="info-item-value">{result.version}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Type</div>
              <div className="info-item-value">
                {result.is_private ? 'Private' : result.is_loopback ? 'Loopback' : 'Public'}
              </div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Hex</div>
              <div className="info-item-value" style={{fontFamily: 'monospace', fontSize: '0.8125rem'}}>{result.hex}</div>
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
    if (!cidr) {
      toast.error('Please enter CIDR notation');
      return;
    }
    try {
      const response = await axios.post(`${API}/tools/cidr-calculator`, { cidr });
      setResult(response.data);
      toast.success('CIDR calculated!');
    } catch (error) {
      toast.error('Invalid CIDR notation');
    }
  };

  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">🌐</div>
        <h3 className="tool-card-title">CIDR Calculator</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>CIDR Notation</Label>
          <input
            value={cidr}
            onChange={(e) => setCidr(e.target.value)}
            placeholder="e.g., 192.168.1.0/24"
            className="glass-input"
          />
        </div>

        <button onClick={calculate} className="glass-button glass-button-primary">
          Calculate
        </button>

        {result && (
          <div className="info-grid">
            <div className="info-item">
              <div className="info-item-label">Network</div>
              <div className="info-item-value">{result.network}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Broadcast</div>
              <div className="info-item-value">{result.broadcast}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Netmask</div>
              <div className="info-item-value">{result.netmask}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Total Hosts</div>
              <div className="info-item-value">{result.total_hosts}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Usable Hosts</div>
              <div className="info-item-value">{result.usable_hosts}</div>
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
    if (!json) {
      toast.error('Please enter JSON');
      return;
    }
    try {
      const response = await axios.post(`${API}/tools/json-validator`, { json_text: json, operation });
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
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">💻</div>
        <h3 className="tool-card-title">JSON Formatter</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>Operation</Label>
          <Select value={operation} onValueChange={setOperation}>
            <SelectTrigger className="glass-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="validate">Validate</SelectItem>
              <SelectItem value="format">Format</SelectItem>
              <SelectItem value="minify">Minify</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="form-group">
          <Label>JSON Input</Label>
          <textarea
            value={json}
            onChange={(e) => setJson(e.target.value)}
            placeholder='{"key": "value"}'
            className="glass-textarea"
            rows={4}
          />
        </div>

        <button onClick={process} className="glass-button glass-button-primary">
          Process
        </button>

        {result && (
          <div className="result-section">
            {result.valid ? (
              result.formatted && (
                <div>
                  <Label>Result</Label>
                  <textarea
                    value={result.formatted}
                    readOnly
                    className="glass-textarea"
                    rows={6}
                  />
                </div>
              )
            ) : (
              <div className="status-badge status-warning">Error: {result.error}</div>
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
    if (!text) {
      toast.error('Please enter text');
      return;
    }
    try {
      const response = await axios.post(`${API}/tools/text-case`, { text, case_type: caseType });
      setResult(response.data.result);
      toast.success('Converted!');
    } catch (error) {
      toast.error('Conversion failed');
    }
  };

  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">💻</div>
        <h3 className="tool-card-title">Text Case Converter</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>Case Type</Label>
          <Select value={caseType} onValueChange={setCaseType}>
            <SelectTrigger className="glass-select">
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
          <Label>Input</Label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="glass-textarea"
            rows={3}
          />
        </div>

        <button onClick={convert} className="glass-button glass-button-primary">
          Convert
        </button>

        {result && (
          <div className="result-section">
            <div className="result-box">
              <code className="result-text">{result}</code>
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
    if (!text) {
      toast.error('Please enter text');
      return;
    }
    try {
      const response = await axios.post(`${API}/tools/base64`, { text, operation });
      setResult(response.data.result);
      toast.success(`${operation === 'encode' ? 'Encoded' : 'Decoded'}!`);
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">🔄</div>
        <h3 className="tool-card-title">Base64</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>Operation</Label>
          <Select value={operation} onValueChange={setOperation}>
            <SelectTrigger className="glass-select">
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
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="glass-textarea"
            rows={3}
          />
        </div>

        <button onClick={process} className="glass-button glass-button-primary">
          {operation === 'encode' ? 'Encode' : 'Decode'}
        </button>

        {result && (
          <div className="result-section">
            <div className="result-box">
              <code className="result-text">{result}</code>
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
    if (!text) {
      toast.error('Please enter text');
      return;
    }
    try {
      const response = await axios.post(`${API}/tools/url-encode`, { text, operation });
      setResult(response.data.result);
      toast.success(`${operation === 'encode' ? 'Encoded' : 'Decoded'}!`);
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">🔄</div>
        <h3 className="tool-card-title">URL Encoder</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>Operation</Label>
          <Select value={operation} onValueChange={setOperation}>
            <SelectTrigger className="glass-select">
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
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="glass-input"
          />
        </div>

        <button onClick={process} className="glass-button glass-button-primary">
          {operation === 'encode' ? 'Encode' : 'Decode'}
        </button>

        {result && (
          <div className="result-section">
            <div className="result-box">
              <code className="result-text">{result}</code>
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
    if (!value) {
      toast.error('Please enter a number');
      return;
    }
    try {
      const response = await axios.post(`${API}/tools/number-converter`, {
        value,
        from_base: parseInt(fromBase),
        to_base: parseInt(toBase),
      });
      setResult(response.data);
      toast.success('Converted!');
    } catch (error) {
      toast.error('Conversion failed');
    }
  };

  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">🔄</div>
        <h3 className="tool-card-title">Number Converter</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>Input</Label>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="glass-input"
          />
        </div>

        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
          <div className="form-group">
            <Label>From Base</Label>
            <Select value={fromBase} onValueChange={setFromBase}>
              <SelectTrigger className="glass-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2">Binary (2)</SelectItem>
                <SelectItem value="8">Octal (8)</SelectItem>
                <SelectItem value="10">Decimal (10)</SelectItem>
                <SelectItem value="16">Hex (16)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="form-group">
            <Label>To Base</Label>
            <Select value={toBase} onValueChange={setToBase}>
              <SelectTrigger className="glass-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2">Binary (2)</SelectItem>
                <SelectItem value="8">Octal (8)</SelectItem>
                <SelectItem value="10">Decimal (10)</SelectItem>
                <SelectItem value="16">Hex (16)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <button onClick={convert} className="glass-button glass-button-primary">
          Convert
        </button>

        {result && (
          <div className="info-grid">
            <div className="info-item">
              <div className="info-item-label">Result</div>
              <div className="info-item-value" style={{fontFamily: 'monospace'}}>{result.result}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Decimal</div>
              <div className="info-item-value">{result.decimal_value}</div>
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
    if (!octal || octal.length !== 3) {
      toast.error('Please enter 3-digit octal (e.g., 755)');
      return;
    }
    try {
      const response = await axios.post(`${API}/tools/linux-permissions`, { octal });
      setResult(response.data);
      toast.success('Calculated!');
    } catch (error) {
      toast.error('Invalid permission');
    }
  };

  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">⚙️</div>
        <h3 className="tool-card-title">Linux Permissions</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>Octal (e.g., 755)</Label>
          <input
            value={octal}
            onChange={(e) => setOctal(e.target.value)}
            maxLength={3}
            className="glass-input"
          />
        </div>

        <button onClick={calculate} className="glass-button glass-button-primary">
          Calculate
        </button>

        {result && (
          <div className="result-section">
            <div className="meta-info">
              <span>Symbolic: <strong style={{fontFamily: 'monospace'}}>{result.symbolic}</strong></span>
            </div>
            <div className="info-grid">
              <div className="info-item">
                <div className="info-item-label">Owner</div>
                <div className="info-item-value">
                  {result.owner.read ? 'R' : '-'}
                  {result.owner.write ? 'W' : '-'}
                  {result.owner.execute ? 'X' : '-'}
                </div>
              </div>
              <div className="info-item">
                <div className="info-item-label">Group</div>
                <div className="info-item-value">
                  {result.group.read ? 'R' : '-'}
                  {result.group.write ? 'W' : '-'}
                  {result.group.execute ? 'X' : '-'}
                </div>
              </div>
              <div className="info-item">
                <div className="info-item-label">Others</div>
                <div className="info-item-value">
                  {result.others.read ? 'R' : '-'}
                  {result.others.write ? 'W' : '-'}
                  {result.others.execute ? 'X' : '-'}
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
    if (!token) {
      toast.error('Please enter JWT token');
      return;
    }
    try {
      const response = await axios.post(`${API}/tools/jwt-decoder`, { token });
      setResult(response.data);
      toast.success('Decoded!');
    } catch (error) {
      toast.error('Invalid JWT');
    }
  };

  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">🔌</div>
        <h3 className="tool-card-title">JWT Decoder</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>JWT Token</Label>
          <textarea
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="glass-textarea"
            rows={3}
          />
        </div>

        <button onClick={decode} className="glass-button glass-button-primary">
          Decode
        </button>

        {result && (
          <div className="result-section">
            <div>
              <Label>Header</Label>
              <textarea
                value={JSON.stringify(result.header, null, 2)}
                readOnly
                className="glass-textarea"
                rows={3}
              />
            </div>
            <div>
              <Label>Payload</Label>
              <textarea
                value={JSON.stringify(result.payload, null, 2)}
                readOnly
                className="glass-textarea"
                rows={5}
              />
            </div>
            <div className="meta-info">
              <span className={result.is_expired ? 'status-badge status-warning' : 'status-badge status-success'}>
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
      toast.success('Generated!');
    } catch (error) {
      toast.error('Failed');
    }
  };

  const copy = () => {
    navigator.clipboard.writeText(result);
    toast.success('Copied!');
  };

  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">🔌</div>
        <h3 className="tool-card-title">API Key Generator</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>Length: {length[0]}</Label>
          <div className="slider-container">
            <Slider value={length} onValueChange={setLength} min={16} max={128} className="slider" />
          </div>
        </div>

        <div className="form-group">
          <Label>Prefix (optional)</Label>
          <input
            value={prefix}
            onChange={(e) => setPrefix(e.target.value)}
            placeholder="e.g., sk"
            className="glass-input"
          />
        </div>

        <button onClick={generate} className="glass-button glass-button-primary">
          Generate
        </button>

        {result && (
          <div className="result-section">
            <div className="result-box">
              <code className="result-text">{result}</code>
              <button onClick={copy} className="copy-button">Copy</button>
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
      const response = await axios.post(`${API}/tools/uuid-generator`, { version: 4, count: count[0] });
      setResult(response.data.uuids);
      toast.success('Generated!');
    } catch (error) {
      toast.error('Failed');
    }
  };

  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">🧮</div>
        <h3 className="tool-card-title">UUID Generator</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>Count: {count[0]}</Label>
          <div className="slider-container">
            <Slider value={count} onValueChange={setCount} min={1} max={10} className="slider" />
          </div>
        </div>

        <button onClick={generate} className="glass-button glass-button-primary">
          Generate
        </button>

        {result.length > 0 && (
          <div className="result-section">
            {result.map((uuid, i) => (
              <div key={i} className="result-box">
                <code className="result-text">{uuid}</code>
                <button onClick={() => { navigator.clipboard.writeText(uuid); toast.success('Copied!'); }} className="copy-button">Copy</button>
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
      toast.success('Converted!');
    } catch (error) {
      toast.error('Conversion failed');
    }
  };

  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">🧮</div>
        <h3 className="tool-card-title">Unix Timestamp</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>Operation</Label>
          <Select value={operation} onValueChange={setOperation}>
            <SelectTrigger className="glass-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="to_date">Timestamp → Date</SelectItem>
              <SelectItem value="to_timestamp">Date → Timestamp</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {operation === 'to_date' ? (
          <div className="form-group">
            <Label>Timestamp</Label>
            <input
              value={timestamp}
              onChange={(e) => setTimestamp(e.target.value)}
              placeholder="1609459200"
              className="glass-input"
            />
          </div>
        ) : (
          <div className="form-group">
            <Label>Date/Time (ISO)</Label>
            <input
              value={datetime}
              onChange={(e) => setDatetime(e.target.value)}
              placeholder="2024-01-01T00:00:00Z"
              className="glass-input"
            />
          </div>
        )}

        <button onClick={convert} className="glass-button glass-button-primary">
          Convert
        </button>

        {result && (
          <div className="info-grid">
            {result.timestamp && (
              <div className="info-item">
                <div className="info-item-label">Timestamp</div>
                <div className="info-item-value">{result.timestamp}</div>
              </div>
            )}
            {result.datetime && (
              <div className="info-item">
                <div className="info-item-label">Date/Time</div>
                <div className="info-item-value">{result.datetime}</div>
              </div>
            )}
            {result.iso_format && (
              <div className="info-item">
                <div className="info-item-label">ISO Format</div>
                <div className="info-item-value" style={{fontSize: '0.8125rem'}}>{result.iso_format}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function LoremIpsum() {
  const [count, setCount] = useState([3]);
  const [unit, setUnit] = useState('paragraphs');
  const [result, setResult] = useState('');

  const generate = async () => {
    try {
      const response = await axios.post(`${API}/tools/lorem-ipsum`, { count: count[0], unit });
      setResult(response.data.text);
      toast.success('Generated!');
    } catch (error) {
      toast.error('Failed');
    }
  };

  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">📝</div>
        <h3 className="tool-card-title">Lorem Ipsum</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>Unit</Label>
          <Select value={unit} onValueChange={setUnit}>
            <SelectTrigger className="glass-select">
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
          <div className="slider-container">
            <Slider value={count} onValueChange={setCount} min={1} max={20} className="slider" />
          </div>
        </div>

        <button onClick={generate} className="glass-button glass-button-primary">
          Generate
        </button>

        {result && (
          <div className="result-section">
            <textarea
              value={result}
              readOnly
              className="glass-textarea"
              rows={8}
            />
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
    if (!email) {
      toast.error('Please enter email');
      return;
    }
    try {
      const response = await axios.post(`${API}/tools/email-validator`, { email });
      setResult(response.data);
      if (response.data.valid) {
        toast.success('Valid email!');
      } else {
        toast.error('Invalid email');
      }
    } catch (error) {
      toast.error('Validation failed');
    }
  };

  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <div className="tool-card-icon">🧪</div>
        <h3 className="tool-card-title">Email Validator</h3>
      </div>
      <div className="tool-card-content">
        <div className="form-group">
          <Label>Email Address</Label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@domain.com"
            className="glass-input"
          />
        </div>

        <button onClick={validate} className="glass-button glass-button-primary">
          Validate
        </button>

        {result && (
          <div className="info-grid">
            <div className="info-item">
              <div className="info-item-label">Status</div>
              <div className="info-item-value">
                <span className={result.valid ? 'status-badge status-success' : 'status-badge status-warning'}>
                  {result.valid ? 'Valid ✓' : 'Invalid ✗'}
                </span>
              </div>
            </div>
            {result.domain && (
              <div className="info-item">
                <div className="info-item-label">Domain</div>
                <div className="info-item-value">{result.domain}</div>
              </div>
            )}
            {result.valid && (
              <div className="info-item">
                <div className="info-item-label">Disposable</div>
                <div className="info-item-value">
                  <span className={result.is_disposable ? 'status-badge status-warning' : 'status-badge status-success'}>
                    {result.is_disposable ? 'Yes ⚠' : 'No ✓'}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
