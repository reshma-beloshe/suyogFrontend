import React, { useState, useCallback, useRef } from 'react';
import httpClient from '../Api/axios';

const Upload_Excel = () => {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);

  const isValidExcelFile = (file) => {
    if (!file) return false;
    
    const fileName = file.name.toLowerCase();
    const validExtensions = ['.xls', '.xlsx'];
    const fileExtension = fileName.substring(fileName.lastIndexOf('.'));
    
    return validExtensions.includes(fileExtension);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (isValidExcelFile(selectedFile)) {
      setFile(selectedFile);
      setUploadStatus('');
    } else {
      setUploadStatus('Please select a valid Excel file (.xls or .xlsx)');
      setFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    setIsDragging(true);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles.length > 0) {
      const droppedFile = droppedFiles[0];
      if (isValidExcelFile(droppedFile)) {
        setFile(droppedFile);
        setUploadStatus('');
      } else {
        setUploadStatus('Please drop a valid Excel file (.xls or .xlsx)');
        setFile(null);
      }
    }
  };

  const resetForm = () => {
    setFile(null);
    setUploadStatus('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = useCallback(async () => {
    if (!file) {
      setUploadStatus('Please select an Excel file first');
      return;
    }

    setIsLoading(true);
    setUploadStatus('Uploading...');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await httpClient.post('/Punching/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setUploadStatus('File uploaded successfully!');
      console.log('Upload response:', response.data);
      resetForm();
    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatus('Error uploading file. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [file]);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-md p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">Upload Excel File</h1>
        
        {/* Drag and Drop Area */}
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center mb-4 transition-colors ${
            isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400'
          }`}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          {file ? (
            <div className="text-green-600">
              <p className="font-medium">Selected file:</p>
              <p className="text-sm mt-1">{file.name}</p>
            </div>
          ) : (
            <>
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                ></path>
              </svg>
              <p className="mt-2 text-sm text-gray-600">
                <span className="font-medium text-blue-600">Drag and drop</span> your Excel file here or
              </p>
            </>
          )}
          <input
            type="file"
            id="file-upload"
            className="hidden"
            ref={fileInputRef}
            accept=".xls,.xlsx"
            onChange={handleFileChange}
          />
          <label
            htmlFor="file-upload"
            className="mt-2 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 cursor-pointer"
          >
            Select File
          </label>
        </div>

        {/* Status Message */}
        {uploadStatus && (
          <p className={`text-sm text-center mb-4 ${
            uploadStatus.includes('success') ? 'text-green-600' : 
            uploadStatus.includes('Error') ? 'text-red-600' : 'text-blue-600'
          }`}>
            {uploadStatus}
          </p>
        )}

        {/* Upload Button */}
        <div className="text-center">
          <button
            onClick={handleSubmit}
            disabled={!file || isLoading}
            className={`px-6 py-2 rounded-md text-white font-medium ${
              !file || isLoading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            {isLoading ? 'Uploading...' : 'Upload Excel'}
          </button>
        </div>

        {/* Instructions */}
        <div className="mt-6 text-xs text-gray-500">
          <p className="font-medium mb-1">Note:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Only .xls and .xlsx files are accepted</li>
            <li>File should contain proper punching records format</li>
            <li>File size should not exceed 5MB</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Upload_Excel;