import { useState, useRef } from "react";
import { useDispatch } from "react-redux";
import { importData } from "redux/boardSlice";
import { exportData, validateImportData } from "utilis";
import { useToast } from "@chakra-ui/react";
import { AppState } from "types";

interface Props {
  handleClose: () => void;
}

export default function ExportImport({ handleClose }: Props) {
  const dispatch = useDispatch();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [importDataPreview, setImportDataPreview] = useState<AppState | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleExport = () => {
    try {
      const data = exportData();
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const date = new Date().toISOString().slice(0, 10);
      link.download = `kanban-backup-${date}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "导出成功",
        position: "top",
        status: "success",
        duration: 2000,
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: "导出失败",
        description: error instanceof Error ? error.message : "未知错误",
        position: "top",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setImportDataPreview(null);
    setShowConfirm(false);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);

        const validation = validateImportData(parsed);

        if (!validation.valid) {
          setErrorMessage(validation.error || "数据格式错误");
          return;
        }

        setImportDataPreview(validation.data!);
        setShowConfirm(true);
      } catch (error) {
        setErrorMessage(
          `文件解析失败：${error instanceof Error ? error.message : "无效的 JSON 格式"}`
        );
      }
    };
    reader.onerror = () => {
      setErrorMessage("文件读取失败");
    };
    reader.readAsText(file);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleConfirmImport = () => {
    if (!importDataPreview) return;

    dispatch(importData(importDataPreview));

    toast({
      title: "导入成功",
      description: "看板数据已更新",
      position: "top",
      status: "success",
      duration: 2000,
      isClosable: true,
    });

    handleClose();
  };

  return (
    <div className="p-4">
      <h1 className="text-left text-xl font-bold mb-6 dark:text-white text-black">
        导出 / 导入看板数据
      </h1>

      <div className="space-y-6">
        <div className="p-4 bg-gray/5 dark:bg-gray/10 rounded-lg">
          <h2 className="font-bold text-base mb-3 dark:text-white text-black">
            导出数据
          </h2>
          <p className="text-sm text-gray/70 dark:text-gray/60 mb-4">
            将当前所有看板数据导出为 JSON 文件进行备份
          </p>
          <button
            aria-label="导出数据"
            className="w-full bg-primary/70 hover:bg-primary text-white font-bold py-3 px-4 rounded-full text-sm transition-colors"
            type="button"
            onClick={handleExport}
          >
            导出为 JSON 文件
          </button>
        </div>

        <div className="border-t border-gray/20"></div>

        <div className="p-4 bg-gray/5 dark:bg-gray/10 rounded-lg">
          <h2 className="font-bold text-base mb-3 dark:text-white text-black">
            导入数据
          </h2>
          <p className="text-sm text-gray/70 dark:text-gray/60 mb-4">
            从 JSON 文件导入数据，将覆盖当前所有看板数据
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileSelect}
            className="hidden"
          />
          <button
            aria-label="选择文件导入"
            className="w-full bg-primary/70 hover:bg-primary text-white font-bold py-3 px-4 rounded-full text-sm transition-colors"
            type="button"
            onClick={handleImportClick}
          >
            选择 JSON 文件
          </button>
        </div>

        {errorMessage && (
          <div className="p-4 bg-error/10 border border-error/30 rounded-lg">
            <p className="text-error text-sm font-medium">{errorMessage}</p>
          </div>
        )}

        {showConfirm && importDataPreview && (
          <div className="p-4 bg-warning/10 border border-warning/30 rounded-lg">
            <h3 className="font-bold text-base mb-2 dark:text-white text-black">
              确认导入
            </h3>
            <p className="text-sm text-gray/70 dark:text-gray/60 mb-3">
              即将导入的数据包含：
            </p>
            <ul className="text-sm text-gray/80 dark:text-gray/70 mb-4 space-y-1">
              <li>• 看板数量：{importDataPreview.board.length}</li>
              <li>• 当前看板：{importDataPreview.active?.name || "无"}</li>
              <li>• 工作区：{importDataPreview.profile?.name || "未设置"}</li>
            </ul>
            <p className="text-sm text-error mb-4">
              ⚠️ 导入后将覆盖当前所有数据，此操作不可撤销
            </p>
            <div className="flex gap-3">
              <button
                aria-label="确认导入"
                className="flex-1 bg-error/70 hover:bg-error text-white font-bold py-2 px-4 rounded-md text-sm transition-colors"
                type="button"
                onClick={handleConfirmImport}
              >
                确认导入
              </button>
              <button
                aria-label="取消"
                className="flex-1 bg-gray/70 hover:bg-gray text-white font-bold py-2 px-4 rounded-md text-sm transition-colors"
                type="button"
                onClick={() => {
                  setShowConfirm(false);
                  setImportDataPreview(null);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                }}
              >
                取消
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-gray/20">
        <button
          aria-label="关闭"
          className="w-full bg-gray/70 hover:bg-gray text-white font-bold py-3 px-4 rounded-full text-sm transition-colors"
          type="button"
          onClick={handleClose}
        >
          关闭
        </button>
      </div>
    </div>
  );
}
