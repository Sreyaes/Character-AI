import { useEffect, useState } from "react";


function Characters({
    onSelectCharacter,
    onLogout
}) {

    const [characters, setCharacters] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    // ==========================================
    // LOAD CHARACTERS
    // ==========================================

    useEffect(() => {

        loadCharacters();

    }, []);


    const loadCharacters = async () => {

        const token =
            localStorage.getItem("token");


        console.log(
            "Token:",
            token
        );


        if (!token) {

            setError(
                "You are not logged in."
            );

            setLoading(false);

            return;

        }


        try {

            const response = await fetch(

                "http://127.0.0.1:8000/characters",

                {

                    method: "GET",

                    headers: {

                        "Authorization":
                            `Bearer ${token}`,

                        "Content-Type":
                            "application/json"

                    }

                }

            );


            const data =
                await response.json();


            console.log(
                "Characters response:",
                data
            );


            // ==================================
            // TOKEN INVALID
            // ==================================

            if (response.status === 401) {

                localStorage.removeItem(
                    "token"
                );

                setError(
                    "Session expired. Please login again."
                );

                onLogout();

                return;

            }


            // ==================================
            // OTHER ERROR
            // ==================================

            if (!response.ok) {

                setError(

                    data.detail ||
                    "Failed to load characters"

                );

                return;

            }


            // ==================================
            // SUCCESS
            // ==================================

            setCharacters(data);


        } catch (error) {

            console.error(error);

            setError(
                "Cannot connect to backend"
            );

        } finally {

            setLoading(false);

        }

    };


    // ==========================================
    // LOADING
    // ==========================================

    if (loading) {

        return (

            <div>

                <h2>
                    Loading characters...
                </h2>

            </div>

        );

    }


    // ==========================================
    // PAGE
    // ==========================================

    return (

        <div>

            <h1>
                Choose Your Character
            </h1>


            <button
                type="button"
                onClick={onLogout}
            >

                Logout

            </button>


            {error && (

                <p>
                    {error}
                </p>

            )}


            <hr />


            {characters.length === 0 ? (

                <p>
                    No characters found.
                </p>

            ) : (

                <div>

                    {characters.map(
                        (character) => (

                        <div
                            key={character.id}
                            className="character-card"
                        >

                            <h2>
                                {character.name}
                            </h2>


                            <p>
                                {character.description}
                            </p>


                            <p>

                                <strong>
                                    Personality:
                                </strong>

                                {" "}

                                {character.personality}

                            </p>


                            <button

                                type="button"

                                onClick={() => {

                                    console.log(
                                        "Chat clicked:",
                                        character
                                    );

                                    onSelectCharacter(
                                        character
                                    );

                                }}

                            >

                                Chat

                            </button>

                        </div>

                    ))}

                </div>

            )}

        </div>

    );

}


export default Characters;