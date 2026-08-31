import { useState } from "react";

import Login from "./Login";
import Signup from "./Signup";
import Characters from "./Characters";
import Chat from "./Chat";


function App() {

    const [page, setPage] = useState(
        localStorage.getItem("token")
            ? "characters"
            : "login"
    );

    const [selectedCharacter, setSelectedCharacter] =
        useState(null);


    // ==========================================
    // LOGIN SUCCESS
    // ==========================================

    const handleLoginSuccess = () => {

        setPage("characters");

    };


    // ==========================================
    // LOGOUT
    // ==========================================

    const handleLogout = () => {

        localStorage.removeItem("token");

        setSelectedCharacter(null);

        setPage("login");

    };


    // ==========================================
    // GO TO SIGNUP
    // ==========================================

    const handleGoToSignup = () => {

        setPage("signup");

    };


    // ==========================================
    // GO TO LOGIN
    // ==========================================

    const handleGoToLogin = () => {

        setPage("login");

    };


    // ==========================================
    // SELECT CHARACTER
    // ==========================================

    const handleSelectCharacter = (character) => {

        console.log(
            "Character selected:",
            character
        );

        setSelectedCharacter(character);

        setPage("chat");

    };


    // ==========================================
    // LOGIN PAGE
    // ==========================================

    if (page === "login") {

        return (

            <Login
                onLoginSuccess={
                    handleLoginSuccess
                }

                goToSignup={
                    handleGoToSignup
                }
            />

        );

    }


    // ==========================================
    // SIGNUP PAGE
    // ==========================================

    if (page === "signup") {

        return (

            <Signup
                goToLogin={
                    handleGoToLogin
                }
            />

        );

    }


    // ==========================================
    // CHARACTER PAGE
    // ==========================================

    if (page === "characters") {

        return (

            <Characters

                onSelectCharacter={
                    handleSelectCharacter
                }

                onLogout={
                    handleLogout
                }

            />

        );

    }


    // ==========================================
    // CHAT PAGE
    // ==========================================

    if (page === "chat") {

        return (

            <Chat

                character={
                    selectedCharacter
                }

                onBack={() =>
                    setPage("characters")
                }

            />

        );

    }


    return null;
}


export default App;