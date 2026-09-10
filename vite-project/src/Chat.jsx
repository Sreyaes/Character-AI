import { useEffect, useState } from "react";


function Chat({
    character,
    onBack
}) {

    const [conversationId, setConversationId] =
        useState(null);

    const [messages, setMessages] =
        useState([]);

    const [input, setInput] =
        useState("");

    const [loading, setLoading] =
        useState(false);

    const [creatingConversation, setCreatingConversation] =
        useState(true);

    const [error, setError] =
        useState("");


    // ==========================================
    // CREATE CONVERSATION
    // ==========================================

    useEffect(() => {

        createConversation();

    }, []);


    const createConversation = async () => {

        const token =
            localStorage.getItem("token");


        if (!token) {

            setError(
                "You are not logged in."
            );

            return;

        }


        try {

            const response = await fetch(

                "http://127.0.0.1:8000/conversations",

                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json",

                        "Authorization":
                            `Bearer ${token}`

                    },

                    body: JSON.stringify({

                        character_id:
                            character.id

                    })

                }

            );


            const data =
                await response.json();


            if (!response.ok) {

                setError(

                    data.detail ||
                    "Could not create conversation"

                );

                return;

            }


            console.log(
                "Conversation created:",
                data
            );


            setConversationId(
                data.id
            );


        } catch (error) {

            console.error(error);

            setError(
                "Cannot connect to backend"
            );

        } finally {

            setCreatingConversation(false);

        }

    };


    // ==========================================
    // SEND MESSAGE
    // ==========================================

    const sendMessage = async (e) => {

        e.preventDefault();


        if (!input.trim()) {

            return;

        }


        if (!conversationId) {

            setError(
                "Conversation is not ready."
            );

            return;

        }


        const token =
            localStorage.getItem("token");


        setLoading(true);

        setError("");


        try {

            const response = await fetch(

                `http://127.0.0.1:8000/conversations/${conversationId}/messages`,

                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json",

                        "Authorization":
                            `Bearer ${token}`

                    },

                    body: JSON.stringify({

                        content:
                            input

                    })

                }

            );


            const data =
                await response.json();


            if (!response.ok) {

                setError(

                    data.detail ||
                    "Failed to send message"

                );

                return;

            }


            console.log(
                "Message response:",
                data
            );


            setMessages(
                previous => [
                    ...previous,
                    ...data
                ]
            );


            setInput("");


        } catch (error) {

            console.error(error);

            setError(
                "Cannot connect to backend"
            );

        } finally {

            setLoading(false);

        }

    };


    return (

        <div>

            <button
                type="button"
                onClick={onBack}
            >

                ← Back

            </button>


            <h1>
                Chat with {character.name}
            </h1>


            <p>
                {character.description}
            </p>


            {error && (

                <p>
                    {error}
                </p>

            )}


            {creatingConversation ? (

                <p>
                    Creating conversation...
                </p>

            ) : (

                <>

                    <div>

                        {messages.map(
                            (message) => (

                            <div
                                key={message.id}
                            >

                                <strong>

                                    {message.role === "user"
                                        ? "You"
                                        : character.name}

                                </strong>


                                <p>
                                    {message.content}
                                </p>

                            </div>

                        ))}

                    </div>


                    <form
                        onSubmit={sendMessage}
                    >

                        <input

                            type="text"

                            value={input}

                            onChange={(e) =>
                                setInput(
                                    e.target.value
                                )
                            }

                            placeholder={
                                `Message ${character.name}...`
                            }

                            disabled={loading}

                        />


                        <button

                            type="submit"

                            disabled={loading}

                        >

                            {loading
                                ? "Sending..."
                                : "Send"}

                        </button>

                    </form>

                </>

            )}

        </div>

    );

}


export default Chat;