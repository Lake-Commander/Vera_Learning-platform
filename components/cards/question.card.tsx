import { Ionicons } from "@expo/vector-icons";
import { apiRequest } from "@/utils/api";
import { useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Modal,
  TextInput,
  StyleSheet,
} from "react-native";
import { widthPercentageToDP } from "react-native-responsive-screen";

export default function QuestionsCard({
  item,
  fetchCourseContent,
  courseData,
  contentId,
}: {
  item: CommentType;
  fetchCourseContent: () => void;
  courseData: CoursesType;
  contentId: string;
}) {
  const [open, setOpen] = useState(false);
  const [reply, setReply] = useState("");
  const [showReplies, setshowReplies] = useState(false);

  const handleReplySubmit = async () => {
    try {
      await apiRequest("/add-answer", {
        method: "PUT",
        body: {
          answer: reply,
          courseId: courseData?._id,
          contentId: contentId,
          questionId: item?._id,
        },
      });
      setReply("");
      setOpen(false);
      fetchCourseContent();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      <View style={{ flexDirection: "row", paddingVertical: 10 }}>
        <Image
          style={{ width: 50, height: 50, borderRadius: 100 }}
          source={
            item.user?.avatar?.url
              ? { uri: item.user.avatar.url }
              : require("@/assets/icons/User.png")
          }
        />
        <View style={{ marginHorizontal: 8, flex: 1 }}>
          <View style={{ flex: 1, justifyContent: "space-around" }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <View>
                <Text style={{ fontSize: 18, fontFamily: "Raleway_700Bold" }}>
                  {item.user.name}
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    paddingVertical: 5,
                    paddingHorizontal: 3,
                  }}
                >
                  {item.question}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
      {item?.questionReplies.length === 0 ? (
        <TouchableOpacity onPress={() => setOpen(!open)}>
          <Text style={{ fontSize: 18, paddingLeft: 15, paddingBottom: 10 }}>
            Add Reply
          </Text>
        </TouchableOpacity>
      ) : (
        <View>
          <TouchableOpacity onPress={() => setshowReplies(!showReplies)}>
            <Text style={{ fontSize: 18, paddingLeft: 15, paddingBottom: 10 }}>
              {!showReplies ? "Show" : "Hide"} Replies
            </Text>
          </TouchableOpacity>
          {showReplies && (
            <>
              {item?.questionReplies?.map((reply: any, index: number) => (
                <View
                  style={{
                    flexDirection: "row",
                    paddingVertical: 10,
                    paddingHorizontal: 20,
                  }}
                  key={index}
                >
                  <Image
                    style={{ width: 50, height: 50, borderRadius: 100 }}
                    source={
                      reply.user?.avatar?.url
                        ? { uri: reply.user.avatar.url }
                        : require("@/assets/icons/User.png")
                    }
                  />
                  <View style={{ marginHorizontal: 8, flex: 1 }}>
                    <View style={{ flex: 1, justifyContent: "space-around" }}>
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                        }}
                      >
                        <View>
                          <Text
                            style={{
                              fontSize: 18,
                              fontFamily: "Raleway_700Bold",
                            }}
                          >
                            {reply.user.name}
                          </Text>
                          <Text
                            style={{
                              fontSize: 16,
                              paddingVertical: 5,
                              paddingHorizontal: 3,
                            }}
                          >
                            {reply?.answer}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
              <TouchableOpacity onPress={() => setOpen(!open)}>
                <Text
                  style={{ fontSize: 18, paddingLeft: 15, paddingBottom: 10 }}
                >
                  Add Reply
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}

      <Modal animationType="slide" visible={open}>
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            paddingHorizontal: 15,
            backgroundColor: "#9BA8B2",
          }}
        >
          <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
            <TouchableOpacity onPress={() => setOpen(!open)}>
              <Ionicons name="close-outline" size={25} />
            </TouchableOpacity>
          </View>
          <TextInput
            value={reply}
            onChangeText={setReply}
            placeholder="Add your reply..."
            style={{
              marginVertical: 20,
              textAlignVertical: "top",
              justifyContent: "flex-start",
              backgroundColor: "#fff",
              borderRadius: 10,
              height: 100,
              padding: 10,
            }}
            multiline={true}
          />
          <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
            <TouchableOpacity
              style={[styles.button]}
              disabled={reply === ""}
              onPress={() => handleReplySubmit()}
            >
              <Text style={{ color: "#fff", fontSize: 18, fontWeight: "600" }}>
                Submit
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    width: widthPercentageToDP("35%"),
    height: 40,
    backgroundColor: "#2467EC",
    marginVertical: 10,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
});
