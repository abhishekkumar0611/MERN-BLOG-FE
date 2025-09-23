import { useState, useEffect } from "react";
import axios from "axios";
//import { useParams } from "react-router-dom";

const PostDetails = () => {
    //const { id } = useParams();
    const [post, setPost] = useState(null);
   // const [comment, setComment ] = useState('');
    //const [comments, setComments ] = useState([]);
    const [loading, setLoading ] = useState(true);

   useEffect(() => {
    axios
      .get(`http://localhost:3000/api/posts`, { withCredentials: true })
      .then((res) => {
        setPost(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err.message);
        setLoading(false);
      });
  }, []);
    
   

    // if ( loading ) return <p>...Loading</p>;

     if (!post) return <p>Post not found</p>;

    return (
     <div className="max-w-2xl mx-auto p-6 bg-white shadow rounded">
      <h1 className="text-3xl font-bold mb-2">{post.title}</h1>
      {/* <p className="text-gray-600 mb-4">By {post.author?.userName || "Unknown"}</p> */}
      <p className="text-lg">{post.content}</p>
    </div>
    )

};

export default PostDetails;