import { TokenResponse } from "@react-oauth/google";
import { axiosLogin } from "../api/axiosLogin";
import axios from "axios";

//  User info returned by Google OAuth2 with the token
// {
//     "data": {
//       "email": "coordinador.psp.dp2@gmail.com",
//       "email_verified": true,
//       "family_name": "PSP",
//       "given_name": "Coordinador",
//       "locale": "es",
//       "name": "Coordinador PSP",
//       "picture": "https://lh3.googleusercontent.com/a/ACg8ocI279iGUiC8gUdtW3pE-joshRPy5qkwf2pUDkORMqD4=s96-c",
//       "sub": "107333142020109384856"
//     }
//   }
export const responseOutput = async (response: Omit<TokenResponse, "error" | "error_description" | "error_uri">) => {
    await axios
    .get('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${response.access_token}` },
    })
    .then(res => {
        axiosLogin(res.data.email)
        .then((res) => {
            console.log("res: ", res);
        }).catch((err) => {
            console.log(err);
        });
    });
    // console.log(response);
    
}

export const errorOutput = () => {
    console.log("Hubo un error");
}