import { Entypo } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest } from "@/utils/api";
import { readCartItems } from "@/utils/cart";
import { CURRENCY_CODE } from "@/utils/currency";
import * as Linking from "expo-linking";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import useUser from "@/hooks/auth/useUser";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function CartScreen() {
  const [cartItems, setCartItems] = useState<CoursesType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { authLoading, session } = useUser();

  const loadCart = useCallback(async () => {
    try {
      setCartItems(await readCartItems());
      setErrorMessage(null);
    } catch (error) {
      console.error("Unable to load cart:", error);
      setErrorMessage("We couldn't load your cart. Pull down to try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadCart();
    } finally {
      setRefreshing(false);
    }
  };

  const handleRemoveItem = async (itemId: CoursesType["_id"]) => {
    const updatedCart = cartItems.filter((item) => item._id !== itemId);
    try {
      await AsyncStorage.setItem("cart", JSON.stringify(updatedCart));
      setCartItems(updatedCart);
      setErrorMessage(null);
    } catch (error) {
      console.error("Unable to update cart:", error);
      setErrorMessage("We couldn't remove that course. Please try again.");
    }
  };

  const handlePayment = async () => {
    if (cartItems.length === 0 || isCheckingOut) return;
    if (!session) {
      router.push({
        pathname: "/(routes)/login",
        params: { returnTo: "cart" },
      });
      return;
    }

    setIsCheckingOut(true);
    setErrorMessage(null);
    try {
      const callbackUrl = Linking.createURL("payment-callback", {
        scheme: "myapp",
      });
      const payment = await apiRequest<{
        authorizationUrl: string;
        reference: string;
      }>("/payment", {
        method: "POST",
        body: {
          courseIds: cartItems.map((item) => item._id),
          callbackUrl,
        },
      });

      const result = await WebBrowser.openAuthSessionAsync(
        payment.authorizationUrl,
        callbackUrl
      );
      if (result.type !== "success") {
        setErrorMessage("Checkout was closed before payment was completed.");
        return;
      }

      await apiRequest("/create-mobile-order", {
        method: "POST",
        body: { reference: payment.reference },
      });
      setCartItems([]);
      setOrderSuccess(true);
      try {
        await AsyncStorage.removeItem("cart");
      } catch (error) {
        console.error("Unable to clear cart after successful payment:", error);
        setErrorMessage(
          "Payment succeeded, but your saved cart couldn't be cleared."
        );
      }
    } catch (error) {
      console.error("Unable to complete checkout:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "We couldn't complete checkout. Please try again."
      );
    } finally {
      setIsCheckingOut(false);
    }
  };

  const totalPrice = cartItems.reduce((total, item) => total + item.price, 0);

  return (
    <LinearGradient
      colors={["#E5ECF9", "#F6F7F9"]}
      style={styles.container}
    >
      {orderSuccess ? (
        <View style={styles.successContainer}>
          <Image
            source={require("@/assets/images/account_confirmation.png")}
            style={styles.successImage}
          />
          <Text style={styles.successTitle}>Payment successful</Text>
          <Text style={styles.successDescription}>
            Thank you for your purchase. Your course access is ready.
          </Text>
          {errorMessage ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {errorMessage}
            </Text>
          ) : null}
        </View>
      ) : (
        <View style={styles.container}>
          <FlatList
            data={cartItems}
            keyExtractor={(item) => String(item._id)}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            ListHeaderComponent={
              <View style={styles.listHeader}>
                <Text style={styles.title}>Your cart</Text>
                <Text style={styles.subtitle}>
                  {cartItems.length} {cartItems.length === 1 ? "course" : "courses"}
                </Text>
                {errorMessage ? (
                  <Text accessibilityRole="alert" style={styles.error}>
                    {errorMessage}
                  </Text>
                ) : null}
              </View>
            }
            renderItem={({ item }) => (
              <View style={styles.courseCard}>
                {item.thumbnail.url ? (
                  <Image
                    source={{ uri: item.thumbnail.url }}
                    style={styles.thumbnail}
                    accessibilityLabel={`${item.name} course`}
                  />
                ) : (
                  <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
                    <Entypo name="book" size={28} color="#2467EC" />
                  </View>
                )}
                <View style={styles.courseDetails}>
                  <TouchableOpacity
                    accessibilityRole="button"
                    onPress={() =>
                      router.push({
                        pathname: "/(routes)/course-details",
                        params: { item: JSON.stringify(item) },
                      })
                    }
                  >
                    <Text style={styles.courseName}>{item.name}</Text>
                  </TouchableOpacity>
                  <Text style={styles.courseLevel}>{item.level}</Text>
                  <Text style={styles.coursePrice}>
                    {CURRENCY_CODE} {item.price.toFixed(2)}
                  </Text>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${item.name} from cart`}
                    onPress={() => void handleRemoveItem(item._id)}
                    style={styles.removeButton}
                  >
                    <Text style={styles.removeText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
            ListEmptyComponent={
              isLoading ? (
                <ActivityIndicator
                  accessibilityLabel="Loading cart"
                  color="#2467EC"
                  size="large"
                  style={styles.loading}
                />
              ) : (
                <View style={styles.emptyContainer}>
                  <Image
                    source={require("@/assets/empty_cart.png")}
                    style={styles.emptyImage}
                  />
                  <Text style={styles.emptyTitle}>Your cart is empty</Text>
                  <Text style={styles.emptyDescription}>
                    Add a course and it will appear here.
                  </Text>
                  <TouchableOpacity
                    accessibilityRole="button"
                    onPress={() => router.back()}
                    style={styles.browseButton}
                  >
                    <Text style={styles.browseButtonText}>Continue browsing</Text>
                  </TouchableOpacity>
                </View>
              )
            }
          />
          {cartItems.length > 0 ? (
            <View style={styles.checkoutFooter}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalPrice}>
                  {CURRENCY_CODE} {totalPrice.toFixed(2)}
                </Text>
              </View>
              <TouchableOpacity
                accessibilityRole="button"
                disabled={isCheckingOut || authLoading}
                onPress={() => void handlePayment()}
                style={[
                  styles.checkoutButton,
                  (isCheckingOut || authLoading) && styles.checkoutButtonDisabled,
                ]}
              >
                {isCheckingOut || authLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.checkoutButtonText}>
                    {session ? "Continue to payment" : "Sign in to checkout"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    padding: 16,
  },
  listHeader: {
    marginBottom: 16,
  },
  title: {
    color: "#17191D",
    fontFamily: "Raleway_700Bold",
    fontSize: 26,
  },
  subtitle: {
    color: "#707783",
    fontFamily: "Nunito_400Regular",
    fontSize: 15,
    marginTop: 4,
  },
  error: {
    backgroundColor: "#FFF0EF",
    borderRadius: 8,
    color: "#B42318",
    fontFamily: "Nunito_600SemiBold",
    marginTop: 12,
    padding: 12,
  },
  courseCard: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    flexDirection: "row",
    marginBottom: 12,
    padding: 12,
  },
  thumbnail: {
    borderRadius: 8,
    height: 96,
    marginRight: 14,
    width: 96,
  },
  thumbnailPlaceholder: {
    alignItems: "center",
    backgroundColor: "#EAF0FC",
    justifyContent: "center",
  },
  courseDetails: {
    alignItems: "flex-start",
    flex: 1,
  },
  courseName: {
    color: "#17191D",
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
  },
  courseLevel: {
    color: "#707783",
    fontFamily: "Nunito_400Regular",
    marginTop: 4,
  },
  coursePrice: {
    color: "#2467EC",
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    marginTop: 4,
  },
  removeButton: {
    marginTop: 8,
    paddingVertical: 4,
  },
  removeText: {
    color: "#B42318",
    fontFamily: "Nunito_600SemiBold",
  },
  loading: {
    marginTop: 48,
  },
  emptyContainer: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  emptyImage: {
    height: 170,
    resizeMode: "contain",
    width: 190,
  },
  emptyTitle: {
    color: "#17191D",
    fontFamily: "Raleway_700Bold",
    fontSize: 22,
    marginTop: 16,
  },
  emptyDescription: {
    color: "#707783",
    fontFamily: "Nunito_400Regular",
    marginTop: 6,
  },
  browseButton: {
    backgroundColor: "#2467EC",
    borderRadius: 8,
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  browseButtonText: {
    color: "#FFFFFF",
    fontFamily: "Nunito_600SemiBold",
  },
  checkoutFooter: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    paddingBottom: 24,
  },
  totalRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  totalLabel: {
    color: "#707783",
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
  },
  totalPrice: {
    color: "#17191D",
    fontFamily: "Nunito_700Bold",
    fontSize: 20,
  },
  checkoutButton: {
    alignItems: "center",
    backgroundColor: "#2467EC",
    borderRadius: 8,
    justifyContent: "center",
    minHeight: 50,
  },
  checkoutButtonDisabled: {
    opacity: 0.7,
  },
  checkoutButtonText: {
    color: "#FFFFFF",
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
  },
  successContainer: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  successImage: {
    height: 190,
    marginBottom: 20,
    resizeMode: "contain",
    width: 190,
  },
  successTitle: {
    color: "#17191D",
    fontFamily: "Raleway_700Bold",
    fontSize: 24,
  },
  successDescription: {
    color: "#575757",
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    marginTop: 8,
    textAlign: "center",
  },
});
