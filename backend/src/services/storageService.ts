import AWS from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';

// Configure AWS S3
const s3 = new AWS.S3({
  accessKeyId: process.env.S3_KEY,
  secretAccessKey: process.env.S3_SECRET,
  region: process.env.S3_REGION || 'us-east-1',
  ...(process.env.S3_ENDPOINT && { endpoint: process.env.S3_ENDPOINT })
});

const BUCKET_NAME = process.env.S3_BUCKET || 'medtech-uploads';

class StorageService {
  /**
   * Generate a pre-signed URL for uploading a file
   */
  async getUploadUrl(
    fileName: string,
    fileType: string,
    folder = 'uploads'
  ): Promise<{ uploadUrl: string; fileUrl: string; key: string }> {
    try {
      const key = `${folder}/${uuidv4()}-${fileName}`;
      
      const uploadUrl = await s3.getSignedUrlPromise('putObject', {
        Bucket: BUCKET_NAME,
        Key: key,
        ContentType: fileType,
        Expires: 300 // URL expires in 5 minutes
      });
      
      const fileUrl = `https://${BUCKET_NAME}.s3.${process.env.S3_REGION}.amazonaws.com/${key}`;
      
      return { uploadUrl, fileUrl, key };
    } catch (error) {
      logger.error('Failed to generate upload URL:', error);
      throw new Error('Storage service error');
    }
  }
  
  /**
   * Generate a pre-signed URL for downloading a file
   */
  async getDownloadUrl(key: string, expirySeconds = 3600): Promise<string> {
    try {
      const url = await s3.getSignedUrlPromise('getObject', {
        Bucket: BUCKET_NAME,
        Key: key,
        Expires: expirySeconds
      });
      
      return url;
    } catch (error) {
      logger.error('Failed to generate download URL:', error);
      throw new Error('Storage service error');
    }
  }
  
  /**
   * Delete a file from storage
   */
  async deleteFile(key: string): Promise<boolean> {
    try {
      await s3.deleteObject({
        Bucket: BUCKET_NAME,
        Key: key
      }).promise();
      
      logger.info(`File deleted: ${key}`);
      return true;
    } catch (error) {
      logger.error('Failed to delete file:', error);
      return false;
    }
  }
}

export default new StorageService();
