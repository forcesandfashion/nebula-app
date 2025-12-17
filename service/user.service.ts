import { db, auth, storage } from '../config/firebase';
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  query, 
  where, 
  getDocs 
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { UserDocument, UserProfile, UserRole } from '../types/user.types';

export class UserService {
  // Get current user
  static getCurrentUser() {
    return auth.currentUser;
  }

  // Get user profile from Firestore
  static async getUserProfile(uid: string): Promise<UserProfile | null> {
    try {
      const userDoc = doc(db, 'users', uid);
      const userSnapshot = await getDoc(userDoc);
      
      if (userSnapshot.exists()) {
        return {
          ...userSnapshot.data(),
          uid: userSnapshot.id
        } as UserProfile;
      }
      return null;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  }

  // Update user profile
  static async updateUserProfile(
    uid: string, 
    updates: Partial<UserDocument>
  ): Promise<boolean> {
    try {
      const userDoc = doc(db, 'users', uid);
      await updateDoc(userDoc, {
        ...updates,
        updatedAt: new Date()
      });
      return true;
    } catch (error) {
      console.error('Error updating user profile:', error);
      return false;
    }
  }

  // Upload file to Firebase Storage
  static async uploadFile(
    file: any, 
    path: string, 
    userId: string
  ): Promise<string | null> {
    try {
      const storageRef = ref(storage, `users/${userId}/${path}/${Date.now()}`);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);
      return downloadURL;
    } catch (error) {
      console.error('Error uploading file:', error);
      return null;
    }
  }

  // Get users by role
  static async getUsersByRole(role: UserRole): Promise<UserProfile[]> {
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('role', '==', role));
      const querySnapshot = await getDocs(q);
      
      const users: UserProfile[] = [];
      querySnapshot.forEach((doc) => {
        users.push({
          ...doc.data(),
          uid: doc.id
        } as UserProfile);
      });
      
      return users;
    } catch (error) {
      console.error('Error getting users by role:', error);
      return [];
    }
  }

  // Search users
  static async searchUsers(searchTerm: string): Promise<UserProfile[]> {
    try {
      const usersRef = collection(db, 'users');
      const querySnapshot = await getDocs(usersRef);
      
      const users: UserProfile[] = [];
      querySnapshot.forEach((doc) => {
        const userData = doc.data() as UserDocument;
        
        // Search in various fields
        if (
          userData.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          userData.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          userData.founderProfile?.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          userData.investorProfile?.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          userData.mentorProfile?.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          userData.influencerProfile?.stageName?.toLowerCase().includes(searchTerm.toLowerCase())
        ) {
          users.push({
            ...userData,
            uid: doc.id
          } as UserProfile);
        }
      });
      
      return users;
    } catch (error) {
      console.error('Error searching users:', error);
      return [];
    }
  }

  // Update role-specific profile
  static async updateRoleProfile(
    uid: string,
    role: UserRole,
    profileData: any
  ): Promise<boolean> {
    try {
      const userDoc = doc(db, 'users', uid);
      
      let updateData: any = {};
      switch (role) {
        case 'founder':
          updateData.founderProfile = profileData;
          break;
        case 'investor':
          updateData.investorProfile = profileData;
          break;
        case 'mentor':
          updateData.mentorProfile = profileData;
          break;
        case 'influencer':
          updateData.influencerProfile = profileData;
          break;
      }
      
      updateData.updatedAt = new Date();
      await updateDoc(userDoc, updateData);
      return true;
    } catch (error) {
      console.error('Error updating role profile:', error);
      return false;
    }
  }
}