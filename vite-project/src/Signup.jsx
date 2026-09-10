import { useState } from "react";


function Signup({
    goToLogin
}) {

    const [username, setUsername] =
        useState("");

    const [email, setEmail] =
        useState("");

    const [password, setPassword] =
        useState("");

    const [message, setMessage] =
        useState("");

    const [loading, setLoading] =
        useState(false);


    // ==========================================
    // SIGNUP
    // ==========================================

    const handleSubmit = async (e) => {

        e.preventDefault();

        setMessage("");

        setLoading(true);


        try {

            const response = await fetch(

                "http://127.0.0.1:8000/signup",

                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body: JSON.stringify({

                        username:
                            username,

                        email:
                            email,

                        password:
                            password

                    })

                }

            );


            const data =
                await response.json();


            if (!response.ok) {

                setMessage(

                    data.detail ||
                    "Signup failed"

                );

                return;

            }


            setMessage(

                data.message ||
                "Signup successful! Please login."

            );


            setUsername("");

            setEmail("");

            setPassword("");


        } catch (error) {

            console.error(error);

            setMessage(

                "Cannot connect to backend"

            );

        } finally {

            setLoading(false);

        }

    };


    return (

        <div className="signup-container">

            <h1>
                Character Chat
            </h1>


            <h2>
                Create Account
            </h2>


            <form
                onSubmit={handleSubmit}
            >

                <div>

                    <label>
                        Username
                    </label>

                    <br />

                    <input

                        type="text"

                        value={username}

                        onChange={(e) =>
                            setUsername(
                                e.target.value
                            )
                        }

                        required

                    />

                </div>


                <br />


                <div>

                    <label>
                        Email
                    </label>

                    <br />

                    <input

                        type="email"

                        value={email}

                        onChange={(e) =>
                            setEmail(
                                e.target.value
                            )
                        }

                        required

                    />

                </div>


                <br />


                <div>

                    <label>
                        Password
                    </label>

                    <br />

                    <input

                        type="password"

                        value={password}

                        onChange={(e) =>
                            setPassword(
                                e.target.value
                            )
                        }

                        required

                    />

                </div>


                <br />


                <button
                    type="submit"
                    disabled={loading}
                >

                    {loading
                        ? "Creating..."
                        : "Sign Up"}

                </button>

            </form>


            {message && (

                <p>
                    {message}
                </p>

            )}


            <hr />


            <p>
                Already have an account?
            </p>


            <button
                type="button"
                onClick={goToLogin}
            >

                Back to Login

            </button>

        </div>

    );

}


export default Signup;