import { useContext } from 'react';
import AuthContext from '../context/AuthContext.js'; // Corrected: Removed {}

const useAuth = () => {
  return useContext(AuthContext);
};

export default useAuth;