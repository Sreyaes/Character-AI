import os

from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage


load_dotenv()

api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")

llm = ChatGoogleGenerativeAI(
    model="gemini-3.6-flash",
    temperature=0.8,
    google_api_key=api_key,
) if api_key else None


def _normalize_response_content(content):
    if isinstance(content, str):
        return content

    if isinstance(content, list):
        parts = []
        for item in content:
            if isinstance(item, dict):
                if "text" in item:
                    parts.append(str(item["text"]))
                else:
                    parts.append(str(item))
            elif getattr(item, "text", None):
                parts.append(str(item.text))
            else:
                parts.append(str(item))
        return "".join(parts)

    if isinstance(content, dict):
        if "text" in content:
            return str(content["text"])
        return str(content)

    return str(content)


def generate_character_response(system_prompt: str, messages: list):
    if llm is None:
        raise RuntimeError(
            "GEMINI_API_KEY or GOOGLE_API_KEY is not configured. "
            "Add the key to a .env file in the project root or set it in the environment before using chat features."
        )

    chat_messages = [SystemMessage(content=system_prompt)]

    for message in messages:
        if message.role == "user":
            chat_messages.append(HumanMessage(content=message.content))
        elif message.role == "ai":
            chat_messages.append(AIMessage(content=message.content))

    response = llm.invoke(chat_messages)
    content = getattr(response, "text", None)
    if content is None:
        content = response.content

    return _normalize_response_content(content)
