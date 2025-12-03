import { createContext, useCallback, useContext, useReducer } from "react";
import api from "../Pages/Api";

// 1) create a context
const postContext = createContext();

const initialState = {
  posts: [],
  isLoading: false,
  currentPost: {},
  error: "",
};

function reducer(state, action) {
  switch (action.type) {
    case "loading":
      return { ...state, isLoading: true, error: "" };
    case "posts/loaded":
      return {
        ...state,
        posts: action.payload,
        isLoading: false,
      };

    case "post/loaded":
      return {
        ...state,
        currentPost: action.payload,
        isLoading: false,
      };

    case "post/created":
      return {
        ...state,
        posts: [...state.posts, action.payload],
        currentPost: action.payload,
        isLoading: false,
      };

    case "post/deleted":
      return {
        ...state,
        posts: state.posts.filter((post) => post.serviceId !== action.payload),
        isLoading: false,
        currentPost: {},
      };

    case "rejected":
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };

    default:
      throw new Error(`Unhandled action type: ${action.type}`);
  }
}

// 2) create a provider and add the context to it
function PostProvider({ children }) {
  const [{ posts, isLoading, currentPost, error }, dispatch] = useReducer(
    reducer,
    initialState
  );

  // fetch all posts
  const fetchPosts = useCallback(async () => {
    dispatch({ type: "loading" });
    try {
      const res = await api.get("/services/getAllServices");
      dispatch({ type: "posts/loaded", payload: res.data.data });
    } catch (err) {
      dispatch({
        type: "rejected",
        payload: err.response?.data?.message || "Error loading services",
      });
    }
  }, []);

  // Get single post
  const getPost = useCallback(async (id) => {
    dispatch({ type: "loading" });

    try {
      const res = await api.get(`/services/getService/${id}`);
      dispatch({ type: "post/loaded", payload: res.data.data });
    } catch (err) {
      dispatch({
        type: "rejected",
        payload: err.response?.data?.message || "Error loading service details",
      });
    }
  }, []);

  // Create new post
  async function createPost(formData) {
    dispatch({ type: "loading" });

    const dataToSend = new FormData();

    dataToSend.append("title", formData.title);
    dataToSend.append("description", formData.description);
    dataToSend.append("categoryOfService", formData.categoryOfService);
    dataToSend.append("servicecity", formData.servicecity);
    dataToSend.append("typeOfPlace", formData.typeOfPlace);
    dataToSend.append("serviceAddress", formData.serviceAddress);
    dataToSend.append("PreferredDate", formData.PreferredDate);
    dataToSend.append("budget", formData.budget);

    if (formData.about) {
      dataToSend.append("about", formData.about);
    }

    // Handle image -> send the first file
    if (formData.images && formData.images.length > 0) {
      dataToSend.append("image", formData.images[0]);
    }

    try {
      const res = await api.post("/services/createService", dataToSend);
      const newPost = res.data.data;
      dispatch({ type: "post/created", payload: newPost });
      return newPost;
    } catch (err) {
      const errorMsg =
        err.response?.data?.message || "Failed to create service";
      dispatch({
        type: "rejected",
        payload: errorMsg,
      });
      throw new Error(errorMsg);
    }
  }

  // Delete Post
  async function deletePost(id) {
    dispatch({ type: "loading" });

    try {
      await api.delete(`/services/deleteService/${id}`);
      dispatch({ type: "post/deleted", payload: id });
    } catch (err) {
      dispatch({
        type: "rejected",
        payload: err.response?.data?.message || "Error deleting service",
      });
    }
  }

  return (
    <postContext.Provider
      value={{
        posts,
        isLoading,
        error,
        getPost,
        currentPost,
        createPost,
        deletePost,
        fetchPosts,
      }}
    >
      {children}
    </postContext.Provider>
  );
}

// custom hook
function usePosts() {
  const context = useContext(postContext);
  if (context === undefined)
    throw new Error("usePosts must be used within a postsProvider");
  return context;
}

export { PostProvider, usePosts };
