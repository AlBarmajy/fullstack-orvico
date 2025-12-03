import { createContext, useEffect, useState } from "react";

export const UserContext = createContext(null);

export default function UserContextProvider({ children }) {
  const [userLogin, setUserLogin] = useState(null);   
  const [userType, setUserType] = useState(null);     
  const [userName, setUserName] = useState(null);     

  useEffect(() => {
    const savedToken = localStorage.getItem("userToken");
    const savedType = localStorage.getItem("userType");
    const savedUserName = localStorage.getItem("userName");

    if (savedToken) setUserLogin(savedToken);
    if (savedType) setUserType(savedType);
    if(savedUserName)setUserName(savedUserName);
  }, []); 

  return (
    <UserContext.Provider value={{ userLogin, setUserLogin, userType, setUserType,setUserName,userName }}>
      {children}
    </UserContext.Provider>
  );
}
