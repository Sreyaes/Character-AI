import os

from dotenv import load_dotenv

from langchain_google_genai import ChatGoogleGenerativeAI

from langchain_core.messages import (
    SystemMessage,
    HumanMessage,
    AIMessage
)


load_dotenv()


# ==================================================
# GEMINI MODEL
# ==================================================

llm = ChatGoogleGenerativeAI(

    model="gemini-2.5-flash",

    temperature=0.8,

    google_api_key=os.getenv(
        "GEMINI_API_KEY"
    )
)


# ==================================================
# GENERATE CHARACTER RESPONSE
# ==================================================

def generate_character_response(

    system_prompt: str,

    messages: list

):

    chat_messages = []


    # Character personality

    chat_messages.append(

        SystemMessage(

            content=system_prompt

        )

    )


    # Conversation history

    for message in messages:

        if message.role == "user":

            chat_messages.append(

                HumanMessage(

                    content=message.content

                )

            )


        elif message.role == "ai":

            chat_messages.append(

                AIMessage(

                    content=message.content

                )

            )


    # Call Gemini

    response = llm.invoke(

        chat_messages

    )


    return response.content