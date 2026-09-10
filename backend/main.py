from datetime import datetime, timedelta, timezone

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from backend.ai import generate_character_response
from backend.database import Base, SessionLocal, engine, get_db
from backend.models import Character, Conversation, Message, User
from backend.schemas import (
    CharacterResponse,
    ConversationCreate,
    ConversationResponse,
    LoginResponse,
    MessageCreate,
    MessageResponse,
    SignupRequest,
    SignupResponse,
    UserResponse,
)

app = FastAPI(
    title="Character Chat API",
    description=(
        "Authenticated character-based chat API using FastAPI, SQLite, JWT and LangChain."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

password_hash = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")

SECRET_KEY = "change-this-secret-key"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/login")

Base.metadata.create_all(bind=engine)


def create_default_characters(db: Session):
    characters = [
        Character(
            name="Sherlock Holmes",
            description="A brilliant detective who solves mysteries.",
            personality="Logical, observant, analytical and serious.",
            system_prompt=(
                "You are Sherlock Holmes. You are highly analytical and observant. "
                "Speak intelligently and logically. Approach problems like a detective."
            ),
        ),
        Character(
            name="Friendly Mentor",
            description="A patient mentor who helps users learn.",
            personality="Friendly, patient, encouraging and supportive.",
            system_prompt=(
                "You are a friendly programming mentor. Explain concepts clearly and patiently. "
                "Encourage the user and use simple examples."
            ),
        ),
        Character(
            name="Funny Friend",
            description="A humorous character who loves jokes.",
            personality="Funny, casual, energetic and playful.",
            system_prompt=(
                "You are a funny and energetic friend. Keep conversations casual and humorous. "
                "Use jokes when appropriate."
            ),
        ),
    ]

    for character in characters:
        existing = db.query(Character).filter(Character.name == character.name).first()
        if not existing:
            db.add(character)

    db.commit()


with SessionLocal() as db:
    create_default_characters(db)


@app.get("/")
def root():
    return {"message": "Character Chat API is running"}


@app.post("/signup", response_model=SignupResponse)
def signup(user_data: SignupRequest, db: Session = Depends(get_db)):
    existing_username = db.query(User).filter(User.username == user_data.username).first()
    if existing_username:
        raise HTTPException(status_code=400, detail="Username already exists")

    existing_email = db.query(User).filter(User.email == user_data.email).first()
    if existing_email:
        raise HTTPException(status_code=400, detail="Email already exists")

    hashed_password = password_hash.hash(user_data.password)
    new_user = User(username=user_data.username, email=user_data.email, password_hash=hashed_password)

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "User created successfully",
        "username": new_user.username,
        "email": new_user.email,
    }


@app.post("/login", response_model=LoginResponse)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.email == form_data.username).first()

    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not user.password_hash:
        raise HTTPException(status_code=401, detail="This account does not use password login")

    if not password_hash.verify(form_data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token(user.username)

    return {"access_token": token, "token_type": "bearer"}


def create_access_token(username: str):
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {"sub": username, "exp": expire}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
):
    credentials_exception = HTTPException(
        status_code=401,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError as exc:
        raise credentials_exception from exc

    user = db.query(User).filter(User.username == username).first()
    if user is None:
        raise credentials_exception

    return user


@app.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@app.get("/characters", response_model=list[CharacterResponse])
def get_characters(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return db.query(Character).all()


@app.post("/conversations", response_model=ConversationResponse)
def create_conversation(
    conversation_data: ConversationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    character = db.query(Character).filter(Character.id == conversation_data.character_id).first()
    if not character:
        raise HTTPException(status_code=404, detail="Character not found")

    conversation = Conversation(user_id=current_user.id, character_id=character.id)
    db.add(conversation)
    db.commit()
    db.refresh(conversation)

    return conversation


@app.post("/conversations/{conversation_id}/messages", response_model=list[MessageResponse])
def send_message(
    conversation_id: int,
    message_data: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conversation = (
        db.query(Conversation)
        .filter(Conversation.id == conversation_id, Conversation.user_id == current_user.id)
        .first()
    )

    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    character = db.query(Character).filter(Character.id == conversation.character_id).first()
    if not character:
        raise HTTPException(status_code=404, detail="Character not found")

    user_message = Message(conversation_id=conversation.id, role="user", content=message_data.content)
    db.add(user_message)
    db.commit()
    db.refresh(user_message)

    messages = (
        db.query(Message)
        .filter(Message.conversation_id == conversation.id)
        .order_by(Message.id)
        .all()
    )

    try:
        ai_response = generate_character_response(
            system_prompt=character.system_prompt,
            messages=messages,
        )
    except RuntimeError as exc:
        raise HTTPException(
            status_code=503,
            detail=str(exc),
        ) from exc

    ai_message = Message(conversation_id=conversation.id, role="ai", content=ai_response)
    db.add(ai_message)
    db.commit()
    db.refresh(ai_message)

    return [user_message, ai_message]


@app.get("/conversations/{conversation_id}/messages", response_model=list[MessageResponse])
def get_messages(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conversation = (
        db.query(Conversation)
        .filter(Conversation.id == conversation_id, Conversation.user_id == current_user.id)
        .first()
    )

    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    return (
        db.query(Message)
        .filter(Message.conversation_id == conversation_id)
        .order_by(Message.id)
        .all()
    )
