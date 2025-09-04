import React, { useRef, useEffect, useState } from "react";
import QrScanner from "qr-scanner";
import Dialog from "./Dialog";
import "./QRScanner.css";

const QRScanner = () => {
  const videoRef = useRef(null);
  const currentStepRef = useRef("location"); // Ref để track current step
  const [qrScanner, setQrScanner] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState("");
  const [cameras, setCameras] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState("");

  // State cho 2 ô scan
  const [currentStep, setCurrentStep] = useState("location"); // 'location' hoặc 'product'

  // Update ref whenever currentStep changes
  useEffect(() => {
    currentStepRef.current = currentStep;
  }, [currentStep]);
  const [locationCode, setLocationCode] = useState("");
  const [locationInfo, setLocationInfo] = useState(null);
  const [tempScannedCode, setTempScannedCode] = useState("");
  const [productList, setProductList] = useState([]);

  // Dialog states
  const [showLocationDialog, setShowLocationDialog] = useState(false);
  const [showProductDialog, setShowProductDialog] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    // Check camera permissions and list cameras
    const initCamera = async () => {
      try {
        // First check if camera is supported
        if (!QrScanner.hasCamera()) {
          setError("Thiết bị không có camera hoặc không được hỗ trợ");
          return;
        }

        // Check permissions first without requesting
        try {
          const permissions = await navigator.permissions.query({
            name: "camera",
          });
          console.log("Camera permission status:", permissions.state);

          if (permissions.state === "denied") {
            setError(
              "Quyền camera đã bị từ chối. Vui lòng cho phép trong cài đặt trình duyệt."
            );
            return;
          }
        } catch {
          console.log(
            "Permission query not supported, proceeding with getUserMedia"
          );
        }

        // Request camera permission
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: "environment", // Prefer back camera
            },
          });
          console.log("Camera permission granted");

          // Stop the test stream immediately
          stream.getTracks().forEach((track) => track.stop());
        } catch (permErr) {
          console.error("Camera permission error:", permErr);

          // More specific error messages
          if (permErr.name === "NotAllowedError") {
            setError(
              "Cần cấp quyền truy cập camera. Vui lòng cho phép trong trình duyệt."
            );
          } else if (permErr.name === "NotFoundError") {
            setError("Không tìm thấy camera nào trên thiết bị.");
          } else if (permErr.name === "NotReadableError") {
            setError(
              "Camera đang được sử dụng bởi ứng dụng khác. Vui lòng đóng ứng dụng khác và thử lại."
            );
          } else if (permErr.name === "OverconstrainedError") {
            setError("Không thể truy cập camera sau. Thử lại với camera khác.");
          } else {
            setError(`Lỗi camera: ${permErr.message || permErr.name}`);
          }
          return;
        }

        // List available cameras
        const cameraList = await QrScanner.listCameras(true);
        console.log("Available cameras:", cameraList);
        setCameras(cameraList);

        if (cameraList.length > 0) {
          // Always prefer back camera
          const backCamera = cameraList.find(
            (cam) =>
              cam.label.toLowerCase().includes("back") ||
              cam.label.toLowerCase().includes("rear") ||
              cam.label.toLowerCase().includes("environment")
          );

          if (backCamera) {
            setSelectedCamera(backCamera.id);
            console.log("Using back camera:", backCamera.label);
          } else {
            // If no back camera found, use the last camera (usually back camera)
            setSelectedCamera(cameraList[cameraList.length - 1].id);
            console.log(
              "Back camera not found, using:",
              cameraList[cameraList.length - 1].label
            );
          }
        } else {
          setError("Không tìm thấy camera nào");
        }
      } catch (err) {
        console.error("Camera initialization error:", err);
        setError("Lỗi khởi tạo camera: " + err.message);
      }
    };

    initCamera();

    return () => {
      if (qrScanner) {
        qrScanner.destroy();
      }
    };
  }, []); // Remove qrScanner dependency to prevent loop

  // Handle page visibility changes to refresh camera permission
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && error.includes("camera")) {
        console.log("Page became visible, checking camera...");
        // Small delay to ensure page is fully loaded
        setTimeout(() => {
          refreshCameraPermission();
        }, 500);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [error]);

  const startScanning = async () => {
    if (!videoRef.current) return;

    try {
      setError("");
      setIsScanning(true);

      // Cleanup previous scanner if exists
      if (qrScanner) {
        qrScanner.destroy();
        setQrScanner(null);
      }

      // Create new scanner
      const scanner = new QrScanner(
        videoRef.current,
        (result) => {
          setTempScannedCode(result.data);
          console.log("QR Code detected:", result.data);
          console.log("Current step when QR detected:", currentStep);

          // Tạm dừng scanning trong thời gian hiển thị dialog (không đóng camera)
          scanner.pause();

          // Sử dụng ref để lấy current step chính xác
          setTimeout(() => {
            const step = currentStepRef.current;
            console.log("Current step from ref:", step);

            if (step === "location") {
              console.log("Showing location dialog");
              setShowLocationDialog(true);
            } else if (step === "product") {
              console.log("Showing product dialog");
              setShowProductDialog(true);
            } else {
              console.log("Unknown step:", step);
            }
          }, 100);
        },
        {
          returnDetailedScanResult: true,
          highlightScanRegion: true,
          highlightCodeOutline: true,
          preferredCamera: selectedCamera || "environment",
          maxScansPerSecond: 5,
          // Force back camera
          facingMode: "environment",
        }
      );

      // Start scanner
      await scanner.start();
      setQrScanner(scanner);

      // Double check if video is playing
      setTimeout(() => {
        if (videoRef.current) {
          console.log(
            "Video dimensions:",
            videoRef.current.videoWidth,
            "x",
            videoRef.current.videoHeight
          );
          console.log("Video ready state:", videoRef.current.readyState);
          console.log("Video playing:", !videoRef.current.paused);
        }
      }, 1000);
    } catch (err) {
      console.error("Scanner start error:", err);

      // Handle specific camera errors
      if (err.name === "NotAllowedError") {
        setError("Quyền camera đã bị từ chối. Vui lòng cấp quyền và thử lại.");
      } else if (err.name === "NotFoundError") {
        setError("Không tìm thấy camera. Vui lòng kiểm tra thiết bị.");
      } else if (err.name === "NotReadableError") {
        setError(
          "Camera đang được sử dụng. Vui lòng đóng ứng dụng khác và thử lại."
        );
      } else if (err.name === "OverconstrainedError") {
        setError("Không thể khởi động camera với cài đặt hiện tại.");
      } else if (err.message?.includes("Permission")) {
        setError(
          "Cần cấp quyền truy cập camera. Vui lòng cho phép trong trình duyệt."
        );
      } else {
        setError(
          "Lỗi khi khởi động scanner: " +
            (err.message || err.name || "Unknown error")
        );
      }
      setIsScanning(false);
    }
  };

  const stopScanning = () => {
    if (qrScanner) {
      qrScanner.stop();
      setIsScanning(false);
    }
  };

  const switchCamera = async () => {
    if (qrScanner && cameras.length > 1) {
      const currentIndex = cameras.findIndex(
        (cam) => cam.id === selectedCamera
      );
      const nextIndex = (currentIndex + 1) % cameras.length;
      const nextCamera = cameras[nextIndex];

      setSelectedCamera(nextCamera.id);
      await qrScanner.setCamera(nextCamera.id);
    }
  };

  // Function to refresh camera permissions and retry
  const refreshCameraPermission = async () => {
    try {
      setError("");
      console.log("Refreshing camera permission...");

      // Request permission again
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
        },
      });

      // Stop the test stream
      stream.getTracks().forEach((track) => track.stop());

      // Re-initialize cameras
      const cameraList = await QrScanner.listCameras(true);
      setCameras(cameraList);

      if (cameraList.length > 0) {
        const backCamera = cameraList.find(
          (cam) =>
            cam.label.toLowerCase().includes("back") ||
            cam.label.toLowerCase().includes("rear") ||
            cam.label.toLowerCase().includes("environment")
        );

        if (backCamera) {
          setSelectedCamera(backCamera.id);
        } else {
          setSelectedCamera(cameraList[cameraList.length - 1].id);
        }

        console.log("Camera permission refreshed successfully");
      }
    } catch (err) {
      console.error("Failed to refresh camera permission:", err);
      if (err.name === "NotAllowedError") {
        setError(
          "Vui lòng cấp quyền camera trong cài đặt trình duyệt và tải lại trang."
        );
      } else {
        setError("Không thể làm mới quyền camera: " + err.message);
      }
    }
  };

  // Xác nhận vị trí
  const confirmLocation = () => {
    if (tempScannedCode) {
      setLocationCode(tempScannedCode);
      // Giả lập thông tin vị trí (trong thực tế có thể gọi API)
      setLocationInfo({
        code: tempScannedCode,
        name: `Khu vực ${tempScannedCode}`,
        description: "Kho hàng chính - Tầng 2",
        capacity: "1000 sản phẩm",
        timestamp: new Date().toLocaleString("vi-VN"),
      });
      setCurrentStep("product");
      currentStepRef.current = "product"; // Cập nhật ref ngay lập tức
      setTempScannedCode("");
      setError("");
      setShowLocationDialog(false);

      // Tiếp tục scanning sau khi đóng dialog
      if (qrScanner) {
        qrScanner.start();
      }

      // Hiển thị thông báo thành công
      setSuccessMessage("Vị trí đã được xác nhận thành công!");
      setShowSuccessDialog(true);
    }
  };

  // Thêm sản phẩm vào danh sách
  const addProduct = () => {
    if (tempScannedCode && currentStep === "product") {
      const newProduct = {
        id: Date.now(),
        code: tempScannedCode,
        name: `Sản phẩm ${tempScannedCode}`,
        timestamp: new Date().toLocaleString("vi-VN"),
        location: locationCode,
      };
      setProductList((prev) => [...prev, newProduct]);
      setTempScannedCode("");
      setShowProductDialog(false);

      // Tiếp tục scanning sau khi thêm sản phẩm
      if (qrScanner) {
        qrScanner.start();
      }

      // Hiển thị thông báo thành công
      setSuccessMessage("Sản phẩm đã được thêm vào danh sách!");
      setShowSuccessDialog(true);
    }
  };

  // Xóa sản phẩm khỏi danh sách
  const removeProduct = (productId) => {
    setProductList((prev) =>
      prev.filter((product) => product.id !== productId)
    );
  };

  // Reset toàn bộ
  const resetAll = () => {
    setCurrentStep("location");
    currentStepRef.current = "location"; // Reset ref về location
    setLocationCode("");
    setLocationInfo(null);
    setTempScannedCode("");
    setProductList([]);
    setError("");
  };

  // Copy danh sách sản phẩm
  const copyProductList = () => {
    const text = productList
      .map(
        (product) => `${product.code} - ${product.name} - ${product.timestamp}`
      )
      .join("\n");

    navigator.clipboard.writeText(text).then(() => {
      const copyBtn = document.querySelector(".copy-list-btn");
      if (copyBtn) {
        copyBtn.classList.add("copied");
        setTimeout(() => {
          copyBtn.classList.remove("copied");
        }, 1500);
      }
    });
  };

  return (
    <div className="qr-scanner-container">
      <h2>QR Scanner - Quản lý Kho</h2>

      {/* Step Indicator */}
      <div className="step-indicator">
        <div
          className={`step ${
            currentStep === "location"
              ? "active"
              : locationInfo
              ? "completed"
              : ""
          }`}
        >
          <span className="step-number">1</span>
          <span className="step-title">Vị trí</span>
        </div>
        <div className="step-divider"></div>
        <div className={`step ${currentStep === "product" ? "active" : ""}`}>
          <span className="step-number">2</span>
          <span className="step-title">Sản phẩm</span>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
          {(error.includes("Cần cấp quyền") || error.includes("camera")) && (
            <button
              onClick={refreshCameraPermission}
              className="retry-camera-btn"
              style={{
                marginLeft: "10px",
                padding: "5px 10px",
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "12px",
              }}
            >
              Thử lại
            </button>
          )}
        </div>
      )}

      {/* Camera Section */}
      <div className="camera-section">
        <video
          ref={videoRef}
          className="camera-preview"
          style={{ display: isScanning ? "block" : "none" }}
        />

        {!isScanning && (
          <div className="camera-placeholder">
            <p>
              {currentStep === "location"
                ? "📍 Quét mã vị trí"
                : "📦 Quét mã sản phẩm"}
            </p>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="controls">
        {!isScanning ? (
          <button
            onClick={startScanning}
            className="start-btn"
            disabled={cameras.length === 0}
          >
            {currentStep === "location" ? "Quét Vị Trí" : "Quét Sản Phẩm"}
          </button>
        ) : (
          <button onClick={stopScanning} className="stop-btn">
            Dừng Scan
          </button>
        )}

        {cameras.length > 1 && isScanning && (
          <button onClick={switchCamera} className="switch-camera-btn">
            Đổi Camera
          </button>
        )}

        {locationInfo && (
          <button onClick={resetAll} className="reset-btn">
            Bắt đầu lại
          </button>
        )}
      </div>

      {/* Location Info */}
      {locationInfo && (
        <div className="location-section">
          <h3>📍 Thông tin Vị trí</h3>
          <div className="location-container">
            <div className="location-details">
              <div className="location-item">
                <span className="label">Mã vị trí:</span>
                <span className="value">{locationInfo.code}</span>
              </div>
              <div className="location-item">
                <span className="label">Tên vị trí:</span>
                <span className="value">{locationInfo.name}</span>
              </div>
              <div className="location-item">
                <span className="label">Mô tả:</span>
                <span className="value">{locationInfo.description}</span>
              </div>
              <div className="location-item">
                <span className="label">Sức chứa:</span>
                <span className="value">{locationInfo.capacity}</span>
              </div>
              <div className="location-item">
                <span className="label">Thời gian:</span>
                <span className="value">{locationInfo.timestamp}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product List */}
      {currentStep === "product" && (
        <div className="product-section">
          <div className="product-header">
            <h3>📦 Danh sách Sản phẩm ({productList.length})</h3>
            {productList.length > 0 && (
              <button onClick={copyProductList} className="copy-list-btn">
                Copy danh sách
              </button>
            )}
          </div>

          {productList.length === 0 ? (
            <div className="empty-products">
              <p>
                Chưa có sản phẩm nào. Hãy quét mã sản phẩm để thêm vào danh
                sách.
              </p>
            </div>
          ) : (
            <div className="product-list">
              {productList.map((product) => (
                <div key={product.id} className="product-item">
                  <div className="product-info">
                    <div className="product-code">{product.code}</div>
                    <div className="product-name">{product.name}</div>
                    <div className="product-time">{product.timestamp}</div>
                  </div>
                  <button
                    onClick={() => removeProduct(product.id)}
                    className="remove-product-btn"
                    title="Xóa sản phẩm"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Info */}
      <div className="info">
        <p>
          <strong>Hướng dẫn:</strong>
          {currentStep === "location"
            ? " Bước 1: Quét mã QR vị trí và xác nhận thông tin."
            : " Bước 2: Quét các mã QR sản phẩm để thêm vào danh sách."}
        </p>
        {cameras.length > 0 && (
          <p>
            Camera hiện tại:{" "}
            {cameras.find((cam) => cam.id === selectedCamera)?.label ||
              "Không xác định"}
          </p>
        )}
      </div>

      {/* Location Dialog */}
      <Dialog
        isOpen={showLocationDialog}
        onClose={() => {
          setShowLocationDialog(false);
          setTempScannedCode("");
          // Tiếp tục scanning khi đóng dialog
          if (qrScanner) {
            qrScanner.start();
          }
        }}
        title="Xác nhận Vị trí"
        type="location"
        actions={
          <>
            <button
              className="dialog-btn dialog-btn-secondary"
              onClick={() => {
                setShowLocationDialog(false);
                setTempScannedCode("");
                // Tiếp tục scanning khi hủy
                if (qrScanner) {
                  qrScanner.start();
                }
              }}
            >
              Hủy
            </button>
            <button
              className="dialog-btn dialog-btn-primary"
              onClick={confirmLocation}
            >
              ✅ Xác nhận
            </button>
          </>
        }
      >
        <div className="dialog-code">
          <div className="dialog-code-label">Mã vị trí được quét:</div>
          <div className="dialog-code-value">{tempScannedCode}</div>
        </div>
        <div className="dialog-info">
          <p>
            Bạn có muốn xác nhận vị trí này không? Sau khi xác nhận, bạn sẽ
            chuyển sang bước quét sản phẩm.
          </p>
        </div>
      </Dialog>

      {/* Product Dialog */}
      <Dialog
        isOpen={showProductDialog}
        onClose={() => {
          setShowProductDialog(false);
          setTempScannedCode("");
          // Tiếp tục scanning khi đóng dialog
          if (qrScanner) {
            qrScanner.start();
          }
        }}
        title="Thêm Sản phẩm"
        type="product"
        actions={
          <>
            <button
              className="dialog-btn dialog-btn-secondary"
              onClick={() => {
                setShowProductDialog(false);
                setTempScannedCode("");
                // Tiếp tục scanning khi hủy
                if (qrScanner) {
                  qrScanner.start();
                }
              }}
            >
              Hủy
            </button>
            <button
              className="dialog-btn dialog-btn-success"
              onClick={addProduct}
            >
              📦 Thêm sản phẩm
            </button>
          </>
        }
      >
        <div className="dialog-code">
          <div className="dialog-code-label">Mã sản phẩm được quét:</div>
          <div className="dialog-code-value">{tempScannedCode}</div>
        </div>
        <div className="dialog-info">
          <p>
            Thêm sản phẩm này vào danh sách tại vị trí{" "}
            <strong>{locationCode}</strong>?
          </p>
        </div>
      </Dialog>

      {/* Success Dialog */}
      <Dialog
        isOpen={showSuccessDialog}
        onClose={() => {
          setShowSuccessDialog(false);
          // Tiếp tục scanning sau khi đóng success dialog
          if (qrScanner && isScanning) {
            qrScanner.start();
          }
        }}
        title="Thành công"
        type="success"
        actions={
          <button
            className="dialog-btn dialog-btn-success"
            onClick={() => {
              setShowSuccessDialog(false);
              // Tiếp tục scanning sau khi đóng success dialog
              if (qrScanner && isScanning) {
                qrScanner.start();
              }
            }}
          >
            OK
          </button>
        }
      >
        <div className="dialog-success-message">
          <p>{successMessage}</p>
        </div>
      </Dialog>
    </div>
  );
};

export default QRScanner;
