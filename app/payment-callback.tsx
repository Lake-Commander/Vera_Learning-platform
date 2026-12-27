import { useEffect } from "react";
import { Text, View } from "react-native";
import * as WebBrowser from "expo-web-browser";

export default function PaymentCallbackScreen() {
  useEffect(() => {
    WebBrowser.maybeCompleteAuthSession();
  }, []);

  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <Text>Payment response received. You can return to the app.</Text>
    </View>
  );
}
