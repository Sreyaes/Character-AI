from pydantic import BaseModel, EmailStr


# ==================================================
# SIGNUP
# ==================================================

class SignupRequest(BaseModel):

    username: str
    email: EmailStr
    password: str


class SignupResponse(BaseModel):

    message: str
    username: str
    email: EmailStr


# ==================================================
# LOGIN
# ==================================================

class LoginResponse(BaseModel):

    access_token: str
    token_type: str


# ==================================================
# USER
# ==================================================

class UserResponse(BaseModel):

    id: int
    username: str
    email: EmailStr


# ==================================================
# CHARACTER
# ==================================================

class CharacterResponse(BaseModel):

    id: int
    name: str
    description: str
    personality: str


# ==================================================
# CONVERSATION
# ==================================================

class ConversationCreate(BaseModel):

    character_id: int


class ConversationResponse(BaseModel):

    id: int
    character_id: int


# ==================================================
# MESSAGE
# ==================================================

class MessageCreate(BaseModel):

    content: str


class MessageResponse(BaseModel):

    id: int
    role: str
    content: str