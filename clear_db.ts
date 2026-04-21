import { readFileSync } from "fs";
import path from "path";
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, deleteDoc, doc } from 'firebase/firestore';

async function clearDeliveries() {
  const firebaseConfig = JSON.parse(readFileSync(path.join(process.cwd(), "firebase-applet-config.json"), "utf8"));
  const firebaseApp = initializeApp(firebaseConfig);
  const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

  const snapshot = await getDocs(collection(db, 'deliveries'));
  console.log(`Found ${snapshot.size} deliveries to delete.`);
  
  for (const item of snapshot.docs) {
    await deleteDoc(doc(db, 'deliveries', item.id));
    console.log(`Deleted ${item.id}`);
  }
  
  console.log("Cleanup complete.");
  process.exit(0);
}

clearDeliveries();
