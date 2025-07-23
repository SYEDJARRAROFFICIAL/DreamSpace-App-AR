// // utils/googleAuthHelper.ts
// import { googleLoginApi } from "@/api/auth";
// import * as Google from "expo-auth-session/providers/google";
// import * as WebBrowser from "expo-web-browser";
// import { useEffect } from "react";

// WebBrowser.maybeCompleteAuthSession();

// export function useGoogleAuth() {
//   const [request, response, promptAsync] = Google.useAuthRequest({
//     clientId:
//       "1081052303897-9k5ua12novoauf1i04s3542glpr6chpk.apps.googleusercontent.com",
//     // iosClientId: '',
//     // androidClientId: '',
//     webClientId:
//       "1081052303897-9k5ua12novoauf1i04s3542glpr6chpk.apps.googleusercontent.com",
//     scopes: ["profile", "email"],
//   });

//   useEffect(() => {
//     if (response?.type === "success" && response.authentication?.idToken) {
//       const { idToken } = response.authentication;

//       (async () => {
//         try {
//           const backendResponse = await googleLoginApi(idToken);
//           console.log("User authenticated with backend:", backendResponse);
//         } catch (error: any) {
//           console.error("Backend authentication error:", error.message);
//         }
//       })();
//     }
//   }, [response]);

//   return {
//     promptAsync,
//     request,
//     response,
//   };
// }
