import { ID, Query } from 'appwrite';
import { appwriteConfig, databases, storage } from './appwrite';

const { databaseId, collections, buckets } = appwriteConfig;
const collectionId = collections.certifications;
const bucketId = buckets.certifications;
export const configured = Boolean(databaseId && collectionId && bucketId);
export const acceptedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

export async function listCertificates() {
    const items = [];
    const pageSize = 50;
    while (true) {
        const queries = [Query.orderDesc('issued'), Query.limit(pageSize)];
        if (items.length) queries.push(Query.cursorAfter(items.at(-1).$id));
        const { documents } = await databases.listDocuments({ databaseId, collectionId, queries });
        items.push(...documents);
        if (documents.length < pageSize) break;
    }
    return items.map(item => ({
        ...item,
        url: storage.getFileView({ bucketId, fileId: item.$id }),
        dateLabel: new Date(item.issued).toLocaleDateString('en-GB', {
            month: 'short', year: 'numeric', timeZone: 'UTC',
        }),
    }));
}

export async function uploadCertificate({ title, issuer, issued, file }) {
    if (!title.trim() || !issuer.trim()) throw new Error('Enter a title and issuer.');
    if (!acceptedTypes.includes(file.type)) throw new Error('Select a JPG, PNG, WebP or PDF.');
    const data = {
        title: title.trim(),
        issuer: issuer.trim(),
        issued: new Date(issued).toISOString(),
        isPdf: file.type === 'application/pdf',
    };
    // Use the same ID for the document and its original file.
    const { $id } = await storage.createFile({ bucketId, fileId: ID.unique(), file });
    try {
        await databases.createDocument({ databaseId, collectionId, documentId: $id, data });
    } catch (error) {
        if (error.code >= 400 && error.code < 500) {
            await removeFile($id);
        }
        throw error;
    }
}

async function removeFile(fileId) {
    try {
        await storage.deleteFile({ bucketId, fileId });
    } catch (error) {
        if (error.code !== 404) {
            throw new Error(`Remove file ${fileId} from Appwrite Storage manually. ${error.message}`);
        }
    }
}

export async function deleteCertificate(documentId) {
    await databases.deleteDocument({ databaseId, collectionId, documentId });
    await removeFile(documentId);
}
