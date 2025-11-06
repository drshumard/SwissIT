from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import hashlib
import secrets
import string
import base64
import urllib.parse
import re
import json
import ipaddress
import jwt as pyjwt
import uuid as uuid_lib
from datetime import datetime, timezone, timedelta
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import bcrypt
import math
import socket


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="IT Swiss Army Knife API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# ========== MODELS ==========

class PasswordGenerateRequest(BaseModel):
    length: int = Field(default=16, ge=4, le=128)
    include_uppercase: bool = True
    include_lowercase: bool = True
    include_numbers: bool = True
    include_symbols: bool = True
    exclude_ambiguous: bool = False

class PasswordGenerateResponse(BaseModel):
    password: str
    strength: str
    entropy: float

class HashRequest(BaseModel):
    text: str
    algorithm: str = Field(default="sha256")

class HashResponse(BaseModel):
    md5: Optional[str] = None
    sha1: Optional[str] = None
    sha256: Optional[str] = None
    sha512: Optional[str] = None

class Base64Request(BaseModel):
    text: str
    operation: str = Field(default="encode")  # encode or decode

class Base64Response(BaseModel):
    result: str

class URLEncodeRequest(BaseModel):
    text: str
    operation: str = Field(default="encode")  # encode or decode

class URLEncodeResponse(BaseModel):
    result: str

class IPToolsRequest(BaseModel):
    ip: str

class IPToolsResponse(BaseModel):
    ip: str
    version: str
    is_private: bool
    is_loopback: bool
    is_multicast: bool
    binary: str
    hex: str
    reverse_dns: Optional[str] = None

class CIDRRequest(BaseModel):
    cidr: str

class CIDRResponse(BaseModel):
    network: str
    broadcast: str
    netmask: str
    hostmask: str
    total_hosts: int
    usable_hosts: int
    first_host: str
    last_host: str
    cidr_notation: str

class JWTDecodeRequest(BaseModel):
    token: str

class JWTDecodeResponse(BaseModel):
    header: Dict[str, Any]
    payload: Dict[str, Any]
    signature: str
    is_expired: bool

class UUIDGenerateRequest(BaseModel):
    version: int = Field(default=4)
    count: int = Field(default=1, ge=1, le=100)

class UUIDGenerateResponse(BaseModel):
    uuids: List[str]

class UnixTimestampRequest(BaseModel):
    timestamp: Optional[int] = None
    datetime_str: Optional[str] = None
    operation: str = Field(default="to_date")  # to_date or to_timestamp

class UnixTimestampResponse(BaseModel):
    timestamp: Optional[int] = None
    datetime: Optional[str] = None
    iso_format: Optional[str] = None

class TextCaseRequest(BaseModel):
    text: str
    case_type: str = Field(default="lower")  # lower, upper, title, camel, snake, kebab, pascal

class TextCaseResponse(BaseModel):
    result: str

class JSONValidateRequest(BaseModel):
    json_text: str
    operation: str = Field(default="validate")  # validate, format, minify

class JSONValidateResponse(BaseModel):
    valid: bool
    formatted: Optional[str] = None
    error: Optional[str] = None

class PasswordStrengthRequest(BaseModel):
    password: str

class PasswordStrengthResponse(BaseModel):
    strength: str
    score: int
    entropy: float
    crack_time: str
    suggestions: List[str]

class BcryptRequest(BaseModel):
    password: str
    rounds: int = Field(default=12, ge=4, le=31)

class BcryptResponse(BaseModel):
    hash: str

class BcryptVerifyRequest(BaseModel):
    password: str
    hash: str

class BcryptVerifyResponse(BaseModel):
    valid: bool

class RSAKeyPairRequest(BaseModel):
    key_size: int = Field(default=2048)

class RSAKeyPairResponse(BaseModel):
    public_key: str
    private_key: str
    key_size: int

class LoremIpsumRequest(BaseModel):
    count: int = Field(default=5, ge=1, le=100)
    unit: str = Field(default="paragraphs")  # words, sentences, paragraphs

class LoremIpsumResponse(BaseModel):
    text: str

class EmailValidatorRequest(BaseModel):
    email: str

class EmailValidatorResponse(BaseModel):
    valid: bool
    domain: Optional[str] = None
    is_disposable: bool = False

class LinuxPermissionRequest(BaseModel):
    octal: Optional[str] = None
    symbolic: Optional[str] = None

class LinuxPermissionResponse(BaseModel):
    octal: str
    symbolic: str
    owner: Dict[str, bool]
    group: Dict[str, bool]
    others: Dict[str, bool]

class APIKeyGenerateRequest(BaseModel):
    length: int = Field(default=32, ge=16, le=128)
    prefix: Optional[str] = None

class APIKeyGenerateResponse(BaseModel):
    api_key: str

class NumberConverterRequest(BaseModel):
    value: str
    from_base: int = Field(default=10, ge=2, le=36)
    to_base: int = Field(default=2, ge=2, le=36)

class NumberConverterResponse(BaseModel):
    result: str
    decimal_value: int


# ========== HELPER FUNCTIONS ==========

def calculate_password_strength(password: str) -> tuple:
    """Calculate password strength and entropy"""
    length = len(password)
    char_space = 0
    
    if any(c.islower() for c in password):
        char_space += 26
    if any(c.isupper() for c in password):
        char_space += 26
    if any(c.isdigit() for c in password):
        char_space += 10
    if any(c in string.punctuation for c in password):
        char_space += 32
    
    entropy = length * math.log2(char_space) if char_space > 0 else 0
    
    if entropy < 28:
        strength = "Very Weak"
        score = 0
    elif entropy < 36:
        strength = "Weak"
        score = 1
    elif entropy < 60:
        strength = "Medium"
        score = 2
    elif entropy < 128:
        strength = "Strong"
        score = 3
    else:
        strength = "Very Strong"
        score = 4
    
    return strength, score, entropy

def estimate_crack_time(entropy: float) -> str:
    """Estimate time to crack password"""
    guesses_per_second = 1e9  # 1 billion guesses per second
    total_combinations = 2 ** entropy
    seconds = total_combinations / (2 * guesses_per_second)
    
    if seconds < 1:
        return "Instantly"
    elif seconds < 60:
        return f"{seconds:.0f} seconds"
    elif seconds < 3600:
        return f"{seconds/60:.0f} minutes"
    elif seconds < 86400:
        return f"{seconds/3600:.0f} hours"
    elif seconds < 31536000:
        return f"{seconds/86400:.0f} days"
    else:
        years = seconds / 31536000
        if years < 1000:
            return f"{years:.0f} years"
        elif years < 1000000:
            return f"{years/1000:.0f} thousand years"
        elif years < 1000000000:
            return f"{years/1000000:.0f} million years"
        else:
            return "centuries"

def generate_lorem_ipsum(count: int, unit: str) -> str:
    """Generate lorem ipsum text"""
    lorem_words = [
        "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
        "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
        "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud",
        "exercitation", "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo",
        "consequat", "duis", "aute", "irure", "in", "reprehenderit", "voluptate",
        "velit", "esse", "cillum", "fugiat", "nulla", "pariatur", "excepteur", "sint",
        "occaecat", "cupidatat", "non", "proident", "sunt", "culpa", "qui", "officia",
        "deserunt", "mollit", "anim", "id", "est", "laborum"
    ]
    
    if unit == "words":
        result = []
        for _ in range(count):
            result.append(secrets.choice(lorem_words))
        return " ".join(result)
    
    elif unit == "sentences":
        result = []
        for _ in range(count):
            sentence_length = secrets.randbelow(10) + 5
            words = [secrets.choice(lorem_words) for _ in range(sentence_length)]
            words[0] = words[0].capitalize()
            result.append(" ".join(words) + ".")
        return " ".join(result)
    
    else:  # paragraphs
        result = []
        for _ in range(count):
            num_sentences = secrets.randbelow(5) + 3
            sentences = []
            for _ in range(num_sentences):
                sentence_length = secrets.randbelow(10) + 5
                words = [secrets.choice(lorem_words) for _ in range(sentence_length)]
                words[0] = words[0].capitalize()
                sentences.append(" ".join(words) + ".")
            result.append(" ".join(sentences))
        return "\n\n".join(result)


# ========== API ENDPOINTS ==========

@api_router.get("/")
async def root():
    return {"message": "IT Swiss Army Knife API", "version": "1.0.0"}

# Security & Cryptography
@api_router.post("/tools/password-generator", response_model=PasswordGenerateResponse)
async def generate_password(req: PasswordGenerateRequest):
    chars = ""
    if req.include_lowercase:
        chars += string.ascii_lowercase
    if req.include_uppercase:
        chars += string.ascii_uppercase
    if req.include_numbers:
        chars += string.digits
    if req.include_symbols:
        chars += string.punctuation
    
    if req.exclude_ambiguous:
        ambiguous = "il1Lo0O"
        chars = "".join(c for c in chars if c not in ambiguous)
    
    if not chars:
        raise HTTPException(status_code=400, detail="At least one character type must be selected")
    
    password = "".join(secrets.choice(chars) for _ in range(req.length))
    strength, _, entropy = calculate_password_strength(password)
    
    return PasswordGenerateResponse(password=password, strength=strength, entropy=round(entropy, 2))

@api_router.post("/tools/hash-generator", response_model=HashResponse)
async def generate_hash(req: HashRequest):
    text_bytes = req.text.encode('utf-8')
    
    return HashResponse(
        md5=hashlib.md5(text_bytes).hexdigest(),
        sha1=hashlib.sha1(text_bytes).hexdigest(),
        sha256=hashlib.sha256(text_bytes).hexdigest(),
        sha512=hashlib.sha512(text_bytes).hexdigest()
    )

@api_router.post("/tools/password-strength", response_model=PasswordStrengthResponse)
async def check_password_strength(req: PasswordStrengthRequest):
    strength, score, entropy = calculate_password_strength(req.password)
    crack_time = estimate_crack_time(entropy)
    
    suggestions = []
    if len(req.password) < 12:
        suggestions.append("Use at least 12 characters")
    if not any(c.isupper() for c in req.password):
        suggestions.append("Add uppercase letters")
    if not any(c.islower() for c in req.password):
        suggestions.append("Add lowercase letters")
    if not any(c.isdigit() for c in req.password):
        suggestions.append("Add numbers")
    if not any(c in string.punctuation for c in req.password):
        suggestions.append("Add special characters")
    
    return PasswordStrengthResponse(
        strength=strength,
        score=score,
        entropy=round(entropy, 2),
        crack_time=crack_time,
        suggestions=suggestions
    )

@api_router.post("/tools/bcrypt-hash", response_model=BcryptResponse)
async def bcrypt_hash(req: BcryptRequest):
    password_bytes = req.password.encode('utf-8')
    salt = bcrypt.gensalt(rounds=req.rounds)
    hashed = bcrypt.hashpw(password_bytes, salt)
    return BcryptResponse(hash=hashed.decode('utf-8'))

@api_router.post("/tools/bcrypt-verify", response_model=BcryptVerifyResponse)
async def bcrypt_verify(req: BcryptVerifyRequest):
    try:
        password_bytes = req.password.encode('utf-8')
        hash_bytes = req.hash.encode('utf-8')
        valid = bcrypt.checkpw(password_bytes, hash_bytes)
        return BcryptVerifyResponse(valid=valid)
    except Exception:
        return BcryptVerifyResponse(valid=False)

# Data Conversion & Encoding
@api_router.post("/tools/base64", response_model=Base64Response)
async def base64_convert(req: Base64Request):
    try:
        if req.operation == "encode":
            result = base64.b64encode(req.text.encode('utf-8')).decode('utf-8')
        else:
            result = base64.b64decode(req.text).decode('utf-8')
        return Base64Response(result=result)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Conversion error: {str(e)}")

@api_router.post("/tools/url-encode", response_model=URLEncodeResponse)
async def url_encode(req: URLEncodeRequest):
    try:
        if req.operation == "encode":
            result = urllib.parse.quote(req.text)
        else:
            result = urllib.parse.unquote(req.text)
        return URLEncodeResponse(result=result)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Conversion error: {str(e)}")

@api_router.post("/tools/number-converter", response_model=NumberConverterResponse)
async def convert_number(req: NumberConverterRequest):
    try:
        # Convert from source base to decimal
        decimal_value = int(req.value, req.from_base)
        
        # Convert from decimal to target base
        if req.to_base == 10:
            result = str(decimal_value)
        elif req.to_base == 2:
            result = bin(decimal_value)[2:]
        elif req.to_base == 8:
            result = oct(decimal_value)[2:]
        elif req.to_base == 16:
            result = hex(decimal_value)[2:].upper()
        else:
            # Custom base conversion
            digits = string.digits + string.ascii_uppercase
            if decimal_value == 0:
                result = "0"
            else:
                result = ""
                num = abs(decimal_value)
                while num > 0:
                    result = digits[num % req.to_base] + result
                    num //= req.to_base
                if decimal_value < 0:
                    result = "-" + result
        
        return NumberConverterResponse(result=result, decimal_value=decimal_value)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Conversion error: {str(e)}")

# Network & DNS Tools
@api_router.post("/tools/ip-tools", response_model=IPToolsResponse)
async def ip_tools(req: IPToolsRequest):
    try:
        ip = ipaddress.ip_address(req.ip)
        
        # Get reverse DNS if possible
        reverse_dns = None
        try:
            reverse_dns = socket.gethostbyaddr(req.ip)[0]
        except:
            pass
        
        return IPToolsResponse(
            ip=str(ip),
            version=f"IPv{ip.version}",
            is_private=ip.is_private,
            is_loopback=ip.is_loopback,
            is_multicast=ip.is_multicast,
            binary=bin(int(ip))[2:].zfill(32 if ip.version == 4 else 128),
            hex=hex(int(ip))[2:].upper(),
            reverse_dns=reverse_dns
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid IP address: {str(e)}")

@api_router.post("/tools/cidr-calculator", response_model=CIDRResponse)
async def cidr_calculator(req: CIDRRequest):
    try:
        network = ipaddress.ip_network(req.cidr, strict=False)
        
        total_hosts = network.num_addresses
        usable_hosts = total_hosts - 2 if total_hosts > 2 else 0
        
        hosts = list(network.hosts())
        first_host = str(hosts[0]) if hosts else str(network.network_address)
        last_host = str(hosts[-1]) if hosts else str(network.broadcast_address)
        
        return CIDRResponse(
            network=str(network.network_address),
            broadcast=str(network.broadcast_address),
            netmask=str(network.netmask),
            hostmask=str(network.hostmask),
            total_hosts=total_hosts,
            usable_hosts=usable_hosts,
            first_host=first_host,
            last_host=last_host,
            cidr_notation=str(network)
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid CIDR notation: {str(e)}")

# API & Web Service Tools
@api_router.post("/tools/jwt-decoder", response_model=JWTDecodeResponse)
async def jwt_decoder(req: JWTDecodeRequest):
    try:
        # Decode without verification
        header = pyjwt.get_unverified_header(req.token)
        payload = pyjwt.decode(req.token, options={"verify_signature": False})
        
        # Extract signature
        parts = req.token.split('.')
        signature = parts[2] if len(parts) > 2 else ""
        
        # Check if expired
        is_expired = False
        if 'exp' in payload:
            exp_timestamp = payload['exp']
            is_expired = datetime.now(timezone.utc).timestamp() > exp_timestamp
        
        return JWTDecodeResponse(
            header=header,
            payload=payload,
            signature=signature,
            is_expired=is_expired
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid JWT token: {str(e)}")

@api_router.post("/tools/api-key-generator", response_model=APIKeyGenerateResponse)
async def generate_api_key(req: APIKeyGenerateRequest):
    chars = string.ascii_letters + string.digits
    key = "".join(secrets.choice(chars) for _ in range(req.length))
    
    if req.prefix:
        key = f"{req.prefix}_{key}"
    
    return APIKeyGenerateResponse(api_key=key)

# Calculators & Converters
@api_router.post("/tools/uuid-generator", response_model=UUIDGenerateResponse)
async def generate_uuid(req: UUIDGenerateRequest):
    uuids = []
    for _ in range(req.count):
        if req.version == 4:
            uuids.append(str(uuid_lib.uuid4()))
        elif req.version == 1:
            uuids.append(str(uuid_lib.uuid1()))
        else:
            uuids.append(str(uuid_lib.uuid4()))
    
    return UUIDGenerateResponse(uuids=uuids)

@api_router.post("/tools/unix-timestamp", response_model=UnixTimestampResponse)
async def unix_timestamp_convert(req: UnixTimestampRequest):
    try:
        if req.operation == "to_date":
            if req.timestamp is None:
                timestamp = int(datetime.now(timezone.utc).timestamp())
            else:
                timestamp = req.timestamp
            
            dt = datetime.fromtimestamp(timestamp, tz=timezone.utc)
            return UnixTimestampResponse(
                timestamp=timestamp,
                datetime=dt.strftime("%Y-%m-%d %H:%M:%S UTC"),
                iso_format=dt.isoformat()
            )
        else:  # to_timestamp
            if req.datetime_str:
                dt = datetime.fromisoformat(req.datetime_str.replace('Z', '+00:00'))
            else:
                dt = datetime.now(timezone.utc)
            
            timestamp = int(dt.timestamp())
            return UnixTimestampResponse(
                timestamp=timestamp,
                datetime=dt.strftime("%Y-%m-%d %H:%M:%S UTC"),
                iso_format=dt.isoformat()
            )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Conversion error: {str(e)}")

@api_router.post("/tools/text-case", response_model=TextCaseResponse)
async def convert_text_case(req: TextCaseRequest):
    text = req.text
    
    if req.case_type == "lower":
        result = text.lower()
    elif req.case_type == "upper":
        result = text.upper()
    elif req.case_type == "title":
        result = text.title()
    elif req.case_type == "camel":
        words = re.sub(r'[^a-zA-Z0-9]', ' ', text).split()
        result = words[0].lower() + ''.join(word.capitalize() for word in words[1:])
    elif req.case_type == "pascal":
        words = re.sub(r'[^a-zA-Z0-9]', ' ', text).split()
        result = ''.join(word.capitalize() for word in words)
    elif req.case_type == "snake":
        result = re.sub(r'[^a-zA-Z0-9]', '_', text).lower()
        result = re.sub(r'_+', '_', result).strip('_')
    elif req.case_type == "kebab":
        result = re.sub(r'[^a-zA-Z0-9]', '-', text).lower()
        result = re.sub(r'-+', '-', result).strip('-')
    else:
        result = text
    
    return TextCaseResponse(result=result)

# Development & Code Tools
@api_router.post("/tools/json-validator", response_model=JSONValidateResponse)
async def validate_json(req: JSONValidateRequest):
    try:
        parsed = json.loads(req.json_text)
        
        if req.operation == "format":
            formatted = json.dumps(parsed, indent=2)
            return JSONValidateResponse(valid=True, formatted=formatted)
        elif req.operation == "minify":
            formatted = json.dumps(parsed, separators=(',', ':'))
            return JSONValidateResponse(valid=True, formatted=formatted)
        else:
            return JSONValidateResponse(valid=True, formatted=req.json_text)
    except json.JSONDecodeError as e:
        return JSONValidateResponse(valid=False, error=str(e))

# Documentation & Productivity
@api_router.post("/tools/lorem-ipsum", response_model=LoremIpsumResponse)
async def generate_lorem(req: LoremIpsumRequest):
    text = generate_lorem_ipsum(req.count, req.unit)
    return LoremIpsumResponse(text=text)

# Testing & QA Tools
@api_router.post("/tools/email-validator", response_model=EmailValidatorResponse)
async def validate_email(req: EmailValidatorRequest):
    # Basic email validation
    email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    valid = bool(re.match(email_pattern, req.email))
    
    domain = None
    is_disposable = False
    
    if valid:
        domain = req.email.split('@')[1]
        # Common disposable email domains
        disposable_domains = [
            'tempmail.com', 'throwaway.email', '10minutemail.com',
            'guerrillamail.com', 'mailinator.com', 'maildrop.cc'
        ]
        is_disposable = domain in disposable_domains
    
    return EmailValidatorResponse(
        valid=valid,
        domain=domain,
        is_disposable=is_disposable
    )

# System & DevOps Tools
@api_router.post("/tools/linux-permissions", response_model=LinuxPermissionResponse)
async def linux_permissions(req: LinuxPermissionRequest):
    try:
        if req.octal:
            octal = req.octal
            if len(octal) != 3:
                raise ValueError("Octal must be 3 digits")
            
            owner_val = int(octal[0])
            group_val = int(octal[1])
            others_val = int(octal[2])
            
            def perms_from_octal(val):
                return {
                    "read": bool(val & 4),
                    "write": bool(val & 2),
                    "execute": bool(val & 1)
                }
            
            owner = perms_from_octal(owner_val)
            group = perms_from_octal(group_val)
            others = perms_from_octal(others_val)
            
            def to_symbolic(perms):
                return ('r' if perms['read'] else '-') + \
                       ('w' if perms['write'] else '-') + \
                       ('x' if perms['execute'] else '-')
            
            symbolic = to_symbolic(owner) + to_symbolic(group) + to_symbolic(others)
            
            return LinuxPermissionResponse(
                octal=octal,
                symbolic=symbolic,
                owner=owner,
                group=group,
                others=others
            )
        else:
            raise HTTPException(status_code=400, detail="Octal value required")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid permission: {str(e)}")


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
