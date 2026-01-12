"use client";

import { useState } from "react";
import { useEmbeddingModel } from "../hooks/useEmbeddingModel";
import { Button } from "./ui/Button";

interface SettingsTabProps {
  onDeleteDatabase: () => Promise<void>;
}

export function SettingsTab({ onDeleteDatabase }: SettingsTabProps) {
  const {
    modelState,
    isModelReady,
    isModelLoading,
    isDeleting,
    loadModel,
    deleteModel,
  } = useEmbeddingModel();

  const [showDeleteModelConfirm, setShowDeleteModelConfirm] = useState(false);
  const [showDeleteDbConfirm, setShowDeleteDbConfirm] = useState(false);
  const [isDeletingDb, setIsDeletingDb] = useState(false);

  const handleDeleteModel = async () => {
    try {
      await deleteModel();
      setShowDeleteModelConfirm(false);
    } catch (error) {
      console.error("Error deleting model:", error);
    }
  };

  const handleDeleteDatabase = async () => {
    try {
      setIsDeletingDb(true);
      await onDeleteDatabase();
      setShowDeleteDbConfirm(false);
      // Reload page after deletion
      window.location.reload();
    } catch (error) {
      console.error("Error deleting database:", error);
      setIsDeletingDb(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Model Info Card */}
      <div className="bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-950/30 dark:to-indigo-950/30 border border-violet-200 dark:border-violet-800 rounded-xl p-5">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-violet-900 dark:text-violet-100 text-lg">
              Qwen3 Embedding 0.6B
            </h3>
            <p className="text-violet-700 dark:text-violet-300 text-sm mt-1">
              Local embedding model with WebGPU acceleration
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          {modelState.status === "idle" && (
            <Button onClick={loadModel}>Load Model</Button>
          )}

          {isModelLoading && (
            <div className="flex items-center gap-3 flex-1">
              <div className="flex-1 bg-violet-200 dark:bg-violet-800 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-violet-600 dark:bg-violet-400 h-full transition-all duration-300 ease-out"
                  style={{ width: `${modelState.downloadProgress}%` }}
                />
              </div>
              <span className="text-sm font-medium text-violet-700 dark:text-violet-300 min-w-[3rem] text-right">
                {modelState.downloadProgress}%
              </span>
            </div>
          )}

          {isModelReady && (
            <>
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  Model Ready
                </span>
              </div>

              {!showDeleteModelConfirm ? (
                <Button
                  onClick={() => setShowDeleteModelConfirm(true)}
                  variant="secondary"
                  disabled={isDeleting}
                >
                  Delete Model
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-red-600 dark:text-red-400">
                    Delete cached model?
                  </span>
                  <Button
                    onClick={handleDeleteModel}
                    variant="secondary"
                    disabled={isDeleting}
                  >
                    {isDeleting ? "Deleting..." : "Confirm"}
                  </Button>
                  <Button
                    onClick={() => setShowDeleteModelConfirm(false)}
                    variant="secondary"
                    disabled={isDeleting}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </>
          )}

          {modelState.status === "error" && (
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-red-500 rounded-full" />
              <span className="text-sm font-medium text-red-700 dark:text-red-400">
                {modelState.error}
              </span>
              <Button onClick={loadModel} variant="secondary">
                Retry
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Database Management Card */}
      <div className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950/30 dark:to-orange-950/30 border border-red-200 dark:border-red-800 rounded-xl p-5">
        <div>
          <h3 className="font-semibold text-red-900 dark:text-red-100 text-lg">
            Database Management
          </h3>
          <p className="text-red-700 dark:text-red-300 text-sm mt-1">
            Permanently delete the database from the file system
          </p>
          <p className="text-red-600 dark:text-red-400 text-xs mt-2">
            ⚠️ Warning: This will delete all items and embeddings. The page will
            reload and the database will be recreated from scratch.
          </p>
        </div>

        <div className="mt-4 flex items-center gap-3">
          {!showDeleteDbConfirm ? (
            <Button
              onClick={() => setShowDeleteDbConfirm(true)}
              variant="secondary"
              disabled={isDeletingDb}
            >
              Delete Database
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-red-600 dark:text-red-400">
                Delete entire database?
              </span>
              <Button
                onClick={handleDeleteDatabase}
                variant="secondary"
                disabled={isDeletingDb}
              >
                {isDeletingDb ? "Deleting..." : "Confirm"}
              </Button>
              <Button
                onClick={() => setShowDeleteDbConfirm(false)}
                variant="secondary"
                disabled={isDeletingDb}
              >
                Cancel
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
