import { useState } from "react";


function Login({
    onLoginSuccess,
    goToSignup
}) {

    const [email, setEmail] =
        useState("");

    const [password, setPassword] =
        useState("");

    const [message, setMessage] =
        useState("");

    const [loading, setLoading] =
        useState(false);


    // ==========================================
    // LOGIN
    // ==========================================

    const handleSubmit = async (e) => {

        e.preventDefault();

        console.log("Login button clicked");

        setMessage("");

        setLoading(true);


        try {

            // OAuth2 form data

            const formData =
                new URLSearchParams();


            formData.append(
                "username",
                email
            );


            formData.append(
                "password",
                password
            );


            console.log(
                "Sending login request..."
            );


            const response = await fetch(

                "http://127.0.0.1:8000/login",

                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/x-www-form-urlencoded"

                    },

                    body: formData

                }

            );


            const data =
                await response.json();


            console.log(
                "Login response:",
                data
            );


            // ==================================
            // LOGIN FAILED
            // ==================================

            if (!response.ok) {

                setMessage(

                    data.detail ||
                    "Login failed"

                );

                return;

            }


            // ==================================
            // LOGIN SUCCESS
            // ==================================

            localStorage.setItem(

                "token",

                data.access_token

            );


            console.log(
                "Token saved"
            );


            setMessage(
                "Login successful!"
            );


            // Go to character page

            onLoginSuccess();


        } catch (error) {

            console.error(
                "Login error:",
                error
            );


            setMessage(

                "Cannot connect to backend"

            );

        } finally {

            setLoading(false);

        }

    };


    // ==========================================
    // UI
    // ==========================================

    return (

        <div className="login-container">

            <h1>
                Character Chat
            </h1>


            <h2>
                Login
            </h2>


            <form
                onSubmit={handleSubmit}
            >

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

                        placeholder="Enter email"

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

                        placeholder="Enter password"

                        required

                    />

                </div>


                <br />


                <button
                    type="submit"
                    disabled={loading}
                >

                    {loading
                        ? "Logging in..."
                        : "Login"}

                </button>

            </form>


            {message && (

                <p>
                    {message}
                </p>

            )}


            <hr />


            <p>
                Don't have an account?
            </p>


            <button
                type="button"
                onClick={goToSignup}
            >

                Create Account

            </button>

        </div>

    );

}


export default Login;