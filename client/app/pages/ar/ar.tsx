import React, { useState, useRef, useEffect, useCallback } from "react";
import { StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../../context/ThemeContext";
import Colors from "../../../constants/Colors";
import { ArrowLeft, RotateCcw, RotateCw, AlertCircle, ZoomIn, ZoomOut, RotateCcw as Reset, Sun, Lightbulb, Target } from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useProductStore } from "../../../store/productStore";
import { Product } from "../../../types/index";
import {
    ViroARScene,
    ViroText,
    ViroTrackingStateConstants,
    ViroARSceneNavigator,
    ViroMaterials,
    ViroAnimations,
    Viro3DObject,
    ViroAmbientLight,
    ViroARPlaneSelector,
    ViroDirectionalLight,
    ViroQuad,
} from "@viro-community/react-viro";

// Enhanced real-time model download progress tracker with smoother transitions
const trackModelDownloadProgress = async (url: string, setProgress: (progress: number) => void) => {
    try {
        const response = await fetch(url, { method: 'HEAD' });
        const contentLength = response.headers.get('Content-Length');

        if (!contentLength) {
            console.log("Content-Length not available, using enhanced simulation");
            // Enhanced fallback with smoother progress simulation
            let progress = 0;
            const interval = setInterval(() => {
                const increment = Math.random() * 8 + 3; // 3-11% increments for smoother feel
                progress += increment;
                if (progress >= 85) {
                    clearInterval(interval);
                    progress = 85; // Reserve 15% for ViroReact processing
                }
                setProgress(Math.min(progress, 85));
            }, 150); // Faster updates for smoother animation
            return;
        }

        const totalSize = parseInt(contentLength, 10);
        console.log(`Model size: ${(totalSize / 1024 / 1024).toFixed(2)}MB - Starting real-time download tracking`);

        // Start actual download with enhanced progress tracking
        const downloadResponse = await fetch(url);
        const reader = downloadResponse.body?.getReader();

        if (!reader) {
            console.log("ReadableStream not supported, using enhanced fallback");
            return;
        }

        let downloadedSize = 0;
        let lastUpdateTime = Date.now();

        while (true) {
            const { done, value } = await reader.read();

            if (done) {
                console.log("Download complete, starting ViroReact processing simulation");
                setProgress(85);

                // Simulate ViroReact processing phase with gradual progress
                let processingProgress = 85;
                const processingInterval = setInterval(() => {
                    processingProgress += Math.random() * 2 + 0.5; // Slow, gradual increase
                    if (processingProgress >= 95) {
                        clearInterval(processingInterval);
                        processingProgress = 95; // Leave final 5% for onLoadEnd
                    }
                    setProgress(Math.min(processingProgress, 95));
                }, 300); // Slower updates during processing

                break;
            }

            downloadedSize += value.length;
            const progress = (downloadedSize / totalSize) * 85; // Reserve 15% for ViroReact processing

            // Throttle progress updates for smoother UI (every 50ms max)
            const now = Date.now();
            if (now - lastUpdateTime >= 50) {
                setProgress(Math.min(progress, 85));
                lastUpdateTime = now;
                console.log(`Real-time download: ${progress.toFixed(1)}% (${(downloadedSize / 1024 / 1024).toFixed(2)}MB/${(totalSize / 1024 / 1024).toFixed(2)}MB)`);
            }
        }

    } catch (error) {
        console.error("Error tracking download progress:", error);
        // Enhanced fallback with better UX
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 6 + 4; // 4-10% increments
            if (progress >= 85) {
                clearInterval(interval);
                progress = 85;
            }
            setProgress(Math.min(progress, 85));
        }, 200);
    }
};

// Initialize materials and animations once outside the component
ViroMaterials.createMaterials({
    wood: {
        diffuseTexture: require("../../../assets/wood.jpeg"),
    },
    shadowReceiver: {
        lightingModel: "Lambert",
        diffuseColor: "#FFFFFF",
        writesToDepthBuffer: true,
        readsFromDepthBuffer: true,
        colorWritesMask: "All",  // Allow color writes so shadows are visible
    },
    transparentShadowReceiver: {
        lightingModel: "Lambert",
        diffuseColor: "#F0F0F0", // Very light gray to catch shadows better
        writesToDepthBuffer: true,
        readsFromDepthBuffer: true,
    },
    planeHighlight: {
        lightingModel: "Lambert",
        diffuseColor: "#4CAF50",
    },
});

// Create pulsing animation for plane indicator
ViroAnimations.registerAnimations({
    pulse: {
        properties: {
            scaleX: 1.3,
            scaleY: 1.3,
            opacity: 0.3,
        },
        easing: "EaseInEaseOut",
        duration: 1000,
    },
});

interface ViroAppProps {
    object: string;
    rotation: number[];
    scale: number[];
    setRotation: (rotation: number[]) => void;
    setScale: (scale: number[]) => void;
    trackingState: number;
    trackingReason: any;
    setTrackingState: (state: number) => void;
    setTrackingReason: (reason: any) => void;
    isObjectPlaced: boolean;
    setIsObjectPlaced: (placed: boolean) => void;
    modelLoading: boolean;
    setModelLoading: (loading: boolean) => void;
    modelError: string | null;
    setModelError: (error: string | null) => void;
    productModel: string | null;
    productName: string;
    onModelError: (event: any) => void;
    ambientIntensity: number;
    directionalIntensity: number;
    shadowOpacity: number;
    shadowMapSize: number;
    lightDirection: number[];
    showShadowQuad: boolean;
    retryKey: number;
    modelPosition: number[];
    setModelPosition: (position: number[]) => void;
    updateModelPosition?: (position: number[]) => void;
    lightEstimate: number;
    setLightEstimate: (estimate: number) => void;
    trackingQuality: 'poor' | 'fair' | 'good' | 'excellent';
    setTrackingQuality: (quality: 'poor' | 'fair' | 'good' | 'excellent') => void;
    planeCount: number;
    setPlaneCount: (count: number) => void;
    featurePointCount: number;
    setFeaturePointCount: (count: number) => void;
    trackingLostCount: number;
    setTrackingLostCount: (count: number) => void;
    lastTrackingUpdate: number;
    setLastTrackingUpdate: (timestamp: number) => void;
    handlePinch: (pinchState: any, scaleFactor: any) => void;
    loadingProgress: number;
    setLoadingProgress: (progress: number) => void;
    isSurfaceDetected: boolean;
    setIsSurfaceDetected: (detected: boolean) => void;
    isSurfaceAnchored: boolean;
    setIsSurfaceAnchored: (anchored: boolean) => void;
}

interface InitialSceneProps {
    sceneNavigator?: any;
    arSceneNavigator?: any;
    [key: string]: any;
}

const InitialScene = (props?: InitialSceneProps): JSX.Element => {
    let data = props?.sceneNavigator?.viroAppProps || { object: "chair" };
    const rotation = data.rotation || [0, 0, 0];
    const scale = data.scale || [1, 1, 1];
    const setRotation = data.setRotation || (() => { });
    const setScale = data.setScale || (() => { });
    const trackingState = data.trackingState;
    const setTrackingState = data.setTrackingState || (() => { });
    const setTrackingReason = data.setTrackingReason || (() => { });
    const isObjectPlaced = data.isObjectPlaced || false;
    const setIsObjectPlaced = data.setIsObjectPlaced || (() => { });
    const setModelLoading = data.setModelLoading || (() => { });
    const setModelError = data.setModelError || (() => { });
    const setLightEstimate = data.setLightEstimate || (() => { });
    const modelPosition = data.modelPosition || [0, 0, 0];
    const setModelPosition = data.setModelPosition || (() => { });
    const updateModelPosition = data.updateModelPosition || setModelPosition;
    const lightEstimate = data.lightEstimate || 1000;
    const setTrackingQuality = data.setTrackingQuality || (() => { });
    const setPlaneCount = data.setPlaneCount || (() => { });
    const setFeaturePointCount = data.setFeaturePointCount || (() => { });
    const setTrackingLostCount = data.setTrackingLostCount || (() => { });
    const setLastTrackingUpdate = data.setLastTrackingUpdate || (() => { });
    const onModelError = data.onModelError || ((event: any) => {
        console.error("Model loading error:", event);
    });
    const productModel = data.productModel;
    const productName = data.productName;
    const handlePinch = data.handlePinch || (() => { });
    const loadingProgress = data.loadingProgress || 0;
    const setLoadingProgress = data.setLoadingProgress || (() => { });
    const isSurfaceDetected = data.isSurfaceDetected || false;
    const setIsSurfaceDetected = data.setIsSurfaceDetected || (() => { });
    const isSurfaceAnchored = data.isSurfaceAnchored || false;
    const setIsSurfaceAnchored = data.setIsSurfaceAnchored || (() => { });

    // Debug logging in InitialScene
    console.log("InitialScene - productModel:", productModel);
    console.log("InitialScene - productName:", productName);

    // --- Lighting & Shadow Tuning Props ---
    const ambientIntensity = data.ambientIntensity ?? 300;
    const directionalIntensity = data.directionalIntensity ?? 900;
    const shadowOpacity = data.shadowOpacity ?? 0.5;
    const shadowMapSize = data.shadowMapSize ?? 2048;
    const lightDirection = data.lightDirection ?? [0, -0.7, -0.7];
    const showShadowQuad = data.showShadowQuad ?? false;

    const onTrackingUpdated = (state: any, reason: any) => {
        setTrackingState(state);
        setTrackingReason(reason);
        setLastTrackingUpdate(Date.now());

        // Enhanced tracking quality assessment
        let quality: 'poor' | 'fair' | 'good' | 'excellent' = 'poor';

        if (state === ViroTrackingStateConstants.TRACKING_NORMAL) {
            // Assess quality based on tracking stability
            // Use string-based reason checking since exact constants may vary
            if (!reason || reason === 0) {
                quality = 'excellent';
            } else if (typeof reason === 'string' && reason.includes('motion')) {
                quality = 'fair';
            } else if (typeof reason === 'string' && reason.includes('features')) {
                quality = 'poor';
            } else {
                quality = 'good';
            }
        } else if (state === ViroTrackingStateConstants.TRACKING_LIMITED) {
            quality = 'fair';
            setTrackingLostCount((prev: number) => prev + 1);
        } else {
            quality = 'poor';
            setTrackingLostCount((prev: number) => prev + 1);
        }

        setTrackingQuality(quality);
    };

    const onAnchorUpdated = (anchorMap: any) => {
        console.log("onAnchorUpdated called with:", anchorMap);

        // Update light estimate based on AR environment
        if (anchorMap && anchorMap.lightEstimate) {
            setLightEstimate(anchorMap.lightEstimate);
        }

        // Enhanced anchor tracking for plane detection with multiple fallback methods
        let detectedPlanes = 0;
        let totalFeaturePoints = 0;

        if (anchorMap) {
            // Method 1: Check anchorMap.anchors (ViroReact standard)
            if (anchorMap.anchors) {
                const anchors = Object.keys(anchorMap.anchors);
                detectedPlanes = anchors.length;
                console.log(`Plane detection method 1: ${detectedPlanes} planes found`);

                // Count feature points if available
                anchors.forEach(anchorId => {
                    const anchor = anchorMap.anchors[anchorId];
                    if (anchor && anchor.featurePoints) {
                        totalFeaturePoints += anchor.featurePoints.length || 0;
                    }
                });
            }

            // Method 2: Direct plane detection from anchorMap
            else if (anchorMap.planeDetection) {
                detectedPlanes = anchorMap.planeDetection.length || 0;
                console.log(`Plane detection method 2: ${detectedPlanes} planes found`);
            }

            // Method 3: Check if anchorMap itself contains plane data
            else if (Array.isArray(anchorMap)) {
                detectedPlanes = anchorMap.length;
                console.log(`Plane detection method 3: ${detectedPlanes} planes found`);
            }

            // Method 4: Any other plane indicators
            else if (anchorMap.planes) {
                detectedPlanes = Object.keys(anchorMap.planes).length;
                console.log(`Plane detection method 4: ${detectedPlanes} planes found`);
            }
        }

        // Update state with detected planes
        setPlaneCount(detectedPlanes);
        setFeaturePointCount(totalFeaturePoints);

        console.log(`Final plane count: ${detectedPlanes}, feature points: ${totalFeaturePoints}`);
    };

    const onObjectClick = (position: any) => {
        if (!isObjectPlaced && !data.modelLoading) {  // Only allow interactions if model is not loading
            if (!isSurfaceAnchored) {
                // First tap: Anchor the surface
                console.log("Surface anchored at position:", position);
                setIsSurfaceAnchored(true);
            } else {
                // Second tap: Place the model
                console.log("Model placed at position:", position);
                setIsObjectPlaced(true);
                setModelPosition(position);
            }
        }
    };

    const onModelLoadStart = () => {
        console.log("onModelLoadStart - Model loading started");
        setModelLoading(true);
        setModelError(null);
        setLoadingProgress(0);

        // Start real-time progress tracking for Vercel blob storage
        if (productModel) {
            trackModelDownloadProgress(productModel, setLoadingProgress);
        }
    };

    const onModelLoadEnd = () => {
        console.log("onModelLoadEnd - Model processing completed by ViroReact");

        // Smooth transition from processing to complete
        const currentProgress = loadingProgress;
        if (currentProgress < 100) {
            // Animate final progress smoothly
            let progress = currentProgress;
            const finalInterval = setInterval(() => {
                progress += 3; // Quick final animation
                if (progress >= 100) {
                    clearInterval(finalInterval);
                    progress = 100;
                    setModelLoading(false); // Only set loading false when we reach 100%
                }
                setLoadingProgress(progress);
            }, 50);
        } else {
            setModelLoading(false);
            setLoadingProgress(100);
        }
    };

    // Determine model source - only use product model link, no fallback
    const getModelSource = () => {
        console.log("getModelSource - productModel:", productModel);
        if (!productModel) {
            // No model available for this product
            console.log("getModelSource - No productModel available");
            return null;
        }
        const source = { uri: productModel };
        console.log("getModelSource - Created source:", source);
        return source;
    };

    const modelSource = getModelSource();
    console.log("InitialScene - Final modelSource:", modelSource);

    return (
        <ViroARScene
            key={`ar-scene-${data.retryKey}`}  // Add key to force scene re-initialization
            onTrackingUpdated={onTrackingUpdated}
            onAnchorUpdated={onAnchorUpdated}
            displayPointCloud={{
                maxPoints: 1000,
                imageScale: [0.005, 0.005, 0.005]
            }}
        >
            {/* Ambient light simulates overall room brightness */}
            <ViroAmbientLight color="#ffffff" intensity={ambientIntensity} />

            {/* Enhanced directional light for pronounced shadows */}
            <ViroDirectionalLight
                color="#ffffff"
                direction={lightDirection}
                castsShadow={true}
                shadowMapSize={Math.min(shadowMapSize, 2048)}  // Higher resolution for softer shadows
                shadowNearZ={0.1}
                shadowFarZ={10}    // Extended range for better shadow coverage
                shadowOpacity={Math.min(shadowOpacity * 2.2 * (lightEstimate / 1000), 0.95)}  // Much stronger shadow intensity
                intensity={directionalIntensity * 1.1 * (lightEstimate / 1000)}
                influenceBitMask={1}
                shadowOrthographicSize={6}
                shadowBias={0.0005}
            />

            {/* Model - placed at world coordinates and free to move anywhere */}
            {modelSource && isObjectPlaced && (
                <Viro3DObject
                    source={modelSource}
                    position={modelPosition}  // Direct position control
                    rotation={((Array.isArray(rotation) && rotation.length === 3 && rotation.every((v) => typeof v === "number" && !isNaN(v))) ? rotation : [0, 0, 0]) as [number, number, number]}
                    scale={((Array.isArray(scale) && scale.length === 3 && scale.every((v) => typeof v === "number" && !isNaN(v))) ? scale : [1, 1, 1]) as [number, number, number]}
                    type="GLB"
                    dragType="FixedToWorld"
                    onDrag={(dragToPos: any, _source: any) => {
                        // Update model position for shadow synchronization only
                        if (Array.isArray(dragToPos) && dragToPos.length === 3) {
                            const [x, y, z] = dragToPos;
                            if (typeof x === "number" && typeof y === "number" && typeof z === "number" &&
                                !isNaN(x) && !isNaN(y) && !isNaN(z)) {
                                // Only update if shadows are enabled to minimize state updates
                                if (showShadowQuad) {
                                    updateModelPosition([x, y, z]);
                                }
                            }
                        }
                    }}
                    onRotate={undefined}  // Disabled gesture rotation - use buttons only
                    onPinch={handlePinch}
                    onClick={() => {
                        if (typeof console !== 'undefined' && console.log) {
                            console.log(`${productName} clicked!!`);
                        }
                    }}
                    onLoadStart={onModelLoadStart}
                    onLoadEnd={onModelLoadEnd}
                    onError={onModelError}
                    lightReceivingBitMask={1}
                    shadowCastingBitMask={1}
                    key={`model-${data.retryKey}`}
                />
            )}

            {/* Enhanced shadow receiver for better shadow visibility */}
            {modelSource && isObjectPlaced && showShadowQuad && (
                <ViroQuad
                    position={[modelPosition[0], modelPosition[1] - 0.005, modelPosition[2]]} // Slightly closer to model
                    rotation={[-90, 0, 0]}
                    width={6}  // Larger shadow surface for better coverage
                    height={6}
                    materials={["transparentShadowReceiver"]}
                    opacity={0.05}  // Very low opacity but enough to catch shadows
                    ignoreEventHandling={true}
                    lightReceivingBitMask={1}
                    shadowCastingBitMask={0}  // Don't cast shadows, only receive them
                />
            )}

            <ViroARPlaneSelector
                key={`plane-selector-${data.retryKey}`}  // Add key to force plane selector re-initialization
                minHeight={0.1}
                minWidth={0.1}
                alignment="HorizontalUpward"
                maxPlanes={30}
                dragType="FixedToWorld"
                onPlaneSelected={(anchor: any) => {
                    console.log("ViroARPlaneSelector - Surface detected:", anchor);
                    setIsSurfaceDetected(true);
                }}
            >
                {/* Enhanced surface detection indicators - only for initial placement */}
                {trackingState === ViroTrackingStateConstants.TRACKING_NORMAL && !isObjectPlaced && isSurfaceDetected && (
                    <>
                        {/* Main center indicator - shows different states */}
                        <ViroQuad
                            position={[0, 0.002, 0]}
                            rotation={[-90, 0, 0]}
                            width={isSurfaceAnchored ? 0.4 : 0.3}
                            height={isSurfaceAnchored ? 0.4 : 0.3}
                            materials={["planeHighlight"]}
                            opacity={isSurfaceAnchored ? 0.9 : 0.6}
                            onClick={(position: any, _source: any) => {
                                onObjectClick(position);
                            }}
                            animation={{
                                name: "pulse",
                                run: !isSurfaceAnchored, // Stop pulsing once anchored
                                loop: true,
                            }}
                        />
                        {/* Corner indicators - show only when surface is detected but not anchored */}
                        {!isSurfaceAnchored && (
                            <>
                                <ViroQuad
                                    position={[0.2, 0.002, 0.2]}
                                    rotation={[-90, 0, 0]}
                                    width={0.1}
                                    height={0.1}
                                    materials={["planeHighlight"]}
                                    opacity={0.4}
                                    ignoreEventHandling={true}
                                />
                                <ViroQuad
                                    position={[-0.2, 0.002, 0.2]}
                                    rotation={[-90, 0, 0]}
                                    width={0.1}
                                    height={0.1}
                                    materials={["planeHighlight"]}
                                    opacity={0.4}
                                    ignoreEventHandling={true}
                                />
                                <ViroQuad
                                    position={[0.2, 0.002, -0.2]}
                                    rotation={[-90, 0, 0]}
                                    width={0.1}
                                    height={0.1}
                                    materials={["planeHighlight"]}
                                    opacity={0.4}
                                    ignoreEventHandling={true}
                                />
                                <ViroQuad
                                    position={[-0.2, 0.002, -0.2]}
                                    rotation={[-90, 0, 0]}
                                    width={0.1}
                                    height={0.1}
                                    materials={["planeHighlight"]}
                                    opacity={0.4}
                                    ignoreEventHandling={true}
                                />
                            </>
                        )}
                    </>
                )}

                {/* Show message when no model is available */}
                {!modelSource && (
                    <ViroText
                        text={`No 3D model available for ${productName}`}
                        position={[0, 0.1, 0]}
                        style={{
                            fontFamily: "Arial",
                            fontSize: 20,
                            color: "#FF6B6B",
                            textAlign: "center"
                        }}
                    />
                )}
            </ViroARPlaneSelector>
        </ViroARScene>
    );
}

export default function ARViewer() {
    const params = useLocalSearchParams();
    const productId = params.productId as string;
    const { products } = useProductStore();
    const { isDark } = useTheme();

    // Find the product based on the passed ID
    const product = products.find((p: Product) => p._id === productId);

    // Debug logging
    console.log("AR Viewer - Product ID:", productId);
    console.log("AR Viewer - Product found:", product);
    console.log("AR Viewer - Model3D data:", product?.model3d);
    console.log("AR Viewer - Model URL:", product?.model3d?.url);

    // State management
    const [object, setObject] = useState(product?.name || "furniture");
    const [rotation, setRotation] = useState([0, 0, 0]);
    const [scale, setScale] = useState([1, 1, 1]);
    const [trackingState, setTrackingState] = useState(ViroTrackingStateConstants.TRACKING_UNAVAILABLE);
    const [trackingReason, setTrackingReason] = useState<any>(null);
    const [isObjectPlaced, setIsObjectPlaced] = useState(false);
    const [modelLoading, setModelLoading] = useState(false);
    const [modelError, setModelError] = useState<string | null>(null);
    const [showPlacementHint, setShowPlacementHint] = useState(false);
    const [retryKey, setRetryKey] = useState(0);
    const [modelPosition, setModelPosition] = useState([0, 0, 0]); // Track model position in world space
    const [lightEstimate, setLightEstimate] = useState(1000);

    // Surface detection states
    const [isSurfaceDetected, setIsSurfaceDetected] = useState(false);
    const [isSurfaceAnchored, setIsSurfaceAnchored] = useState(false);

    // Enhanced tracking state management
    const [trackingQuality, setTrackingQuality] = useState<'poor' | 'fair' | 'good' | 'excellent'>('poor');
    const [planeCount, setPlaneCount] = useState(0);
    const [featurePointCount, setFeaturePointCount] = useState(0);
    const [trackingLostCount, setTrackingLostCount] = useState(0);
    const [lastTrackingUpdate, setLastTrackingUpdate] = useState(Date.now());

    // Real-time model loading progress
    const [loadingProgress, setLoadingProgress] = useState(0);

    // Enhanced Lighting & Shadow Controls for visible shadows on transparent ground
    const [ambientIntensity, setAmbientIntensity] = useState(200); // Lower ambient for better shadow contrast
    const [directionalIntensity, setDirectionalIntensity] = useState(2000); // Higher for stronger shadows
    const [shadowOpacity, setShadowOpacity] = useState(0.95); // Maximum for most visible shadows
    const [shadowMapSize, setShadowMapSize] = useState(2048); // Higher resolution for softer shadows
    const [showShadowQuad, setShowShadowQuad] = useState(false);
    const [lightDirection, setLightDirection] = useState([0, -1, -0.2]); // More overhead for clearer shadows

    // Simple position update function
    const updateModelPosition = useCallback((newPosition: number[]) => {
        setModelPosition(newPosition);
    }, []);

    // Optimized pinch handler with throttling
    const handlePinch = useCallback((pinchState: any, scaleFactor: any) => {
        if (pinchState === 3) {  // Ongoing pinch
            // Ensure we have a valid scale array
            const currentScale = Array.isArray(scale) && scale.length === 3 ? scale : [1, 1, 1];
            const currentScaleValue = currentScale[0];
            const newScale = Math.max(0.1, Math.min(5.0, currentScaleValue * scaleFactor));

            // Only update if scale change is significant (reduces render calls)
            const scaleThreshold = 0.03; // Increased threshold for better performance
            if (Math.abs(newScale - currentScaleValue) > scaleThreshold) {
                setScale([newScale, newScale, newScale]);
            }
        }
    }, [scale]);

    // If product not found, show error
    if (!product) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? Colors.dark.background : Colors.light.background }}>
                <View style={styles.errorContainer}>
                    <AlertCircle size={48} color={Colors.semantic.error.DEFAULT} />
                    <Text style={[styles.errorText, { color: isDark ? Colors.dark.text : Colors.light.text }]}>
                        Product not found
                    </Text>
                    <TouchableOpacity
                        style={[styles.backButton, { backgroundColor: Colors.primary }]}
                        onPress={() => router.back()}
                    >
                        <Text style={styles.backButtonText}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // If product doesn't have AR model, show error
    if (!product.model3d?.url) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? Colors.dark.background : Colors.light.background }}>
                <View style={styles.errorContainer}>
                    <AlertCircle size={48} color={Colors.semantic.error.DEFAULT} />
                    <Text style={[styles.errorText, { color: isDark ? Colors.dark.text : Colors.light.text }]}>
                        No 3D Model Available
                    </Text>
                    <Text style={[styles.errorSubText, { color: isDark ? Colors.dark.secondaryText : Colors.light.secondaryText }]}>
                        {product.name} doesn't have a 3D model for AR viewing.
                    </Text>
                    <TouchableOpacity
                        style={[styles.backButton, { backgroundColor: Colors.primary }]}
                        onPress={() => router.back()}
                    >
                        <Text style={styles.backButtonText}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // Handle model loading errors
    const handleModelError = (event: any) => {
        setModelLoading(false);
        const errorMessage = `Failed to load ${product.name} model. Please check your connection.`;
        setModelError(errorMessage);
        console.error("Model loading error:", event);
    };

    // Get dynamic instruction text based on current state
    const getInstructionText = () => {
        if (modelError) {
            return "Model failed to load. Please try again.";
        }
        if (modelLoading && !isObjectPlaced) {
            return `Loading ${product.name} model... ${Math.round(loadingProgress)}%`;
        }
        if (modelLoading && isObjectPlaced) {
            return `Loading ${product.name}... ${Math.round(loadingProgress)}%`;
        }
        if (trackingState === ViroTrackingStateConstants.TRACKING_UNAVAILABLE) {
            return "🎯 Starting DreamSpace AR...";
        }
        if (trackingState === ViroTrackingStateConstants.TRACKING_LIMITED) {
            return `📱 Move device slowly (Quality: ${trackingQuality.toUpperCase()})`;
        }
        if (trackingState === ViroTrackingStateConstants.TRACKING_NORMAL && !isObjectPlaced) {
            // Show different messages based on surface detection state
            if (isSurfaceAnchored) {
                return `🎯 Tap again to place ${product.name}`;
            } else if (isSurfaceDetected) {
                return `📍 Tap to anchor surface for ${product.name}`;
            }
            return `🔍 Move device to detect surface`;
        }
        if (trackingState === ViroTrackingStateConstants.TRACKING_NORMAL && isObjectPlaced && !modelLoading) {
            return "🎨 Drag to move • Use controls below";
        }
        return "📍 AR tracking lost. Move device slowly to reconnect.";
    };

    const getInstructionColor = () => {
        if (modelError) return Colors.semantic.error.DEFAULT;
        if (trackingState === ViroTrackingStateConstants.TRACKING_NORMAL) {
            return Colors.primary;
        }
        return isDark ? Colors.dark.text : Colors.light.text;
    };

    // Rotate handlers
    const handleRotate = (direction: 'left' | 'right') => {
        setRotation(prev => {
            // Ensure we have a valid array
            const currentRotation = Array.isArray(prev) && prev.length === 3 ? prev : [0, 0, 0];
            const delta = direction === 'left' ? -15 : 15;
            // Only rotate Y axis
            return [currentRotation[0], (currentRotation[1] + delta) % 360, currentRotation[2]];
        });
    };

    // Scale handlers with smooth incremental scaling
    const handleScale = (direction: 'up' | 'down') => {
        setScale(prev => {
            // Ensure we have a valid array
            const currentScale = Array.isArray(prev) && prev.length === 3 ? prev : [1, 1, 1];
            const currentScaleValue = currentScale[0];
            // Use smaller increments for smoother button-based scaling
            const delta = direction === 'up' ? 0.05 : -0.05;
            const newScale = Math.max(0.1, Math.min(5.0, currentScaleValue + delta)); // Extended range for more flexibility
            return [newScale, newScale, newScale];
        });
    };

    // Reset scale to 100% (original size)
    const handleScale100 = () => {
        setScale([1, 1, 1]);
        console.log("Scale reset to 100% (original size)");
    };

    // Reset handlers
    const handleReset = () => {
        setRotation([0, 0, 0]);
        setScale([1, 1, 1]);
        setIsObjectPlaced(false);
    };

    // Enhanced tracking reset - Re-detect surfaces and allow new placement
    const handleTrackingReset = () => {
        console.log("Tracking Reset - Re-initializing surface detection");

        try {
            // Reset tracking statistics safely
            setTrackingLostCount(0);
            setPlaneCount(0);
            setFeaturePointCount(0);

            // Reset surface detection states
            setIsSurfaceDetected(false);
            setIsSurfaceAnchored(false);

            // Remove current model placement
            setIsObjectPlaced(false);

            // Reset model state
            setModelError(null);
            setModelLoading(false);
            setLoadingProgress(0);

            // Reset position to allow new placement - ensure valid array
            setModelPosition([0, 0, 0]);

            // Reset rotation and scale to defaults for new placement - ensure valid arrays
            setRotation([0, 0, 0]);
            setScale([1, 1, 1]);

            // Force ViroARScene to re-initialize by updating retry key
            setRetryKey(prev => prev + 1);

            console.log("Surface detection restarted - move device to detect new surface");
        } catch (error) {
            console.error("Error during tracking reset:", error);
            // Fallback: just update retry key to force scene restart
            setRetryKey(prev => prev + 1);
        }
    };

    // Enhanced control handlers
    const adjustAmbientLight = (delta: number) => {
        setAmbientIntensity(prev => Math.max(0, Math.min(1000, prev + delta)));
    };

    const adjustDirectionalLight = (delta: number) => {
        setDirectionalIntensity(prev => Math.max(0, Math.min(3000, prev + delta)));
    };

    const adjustShadowOpacity = (delta: number) => {
        setShadowOpacity(prev => Math.max(0, Math.min(1, prev + delta)));
    };

    // Show placement hint when object is first placed AND model has finished loading
    useEffect(() => {
        if (isObjectPlaced && !modelLoading && trackingState === ViroTrackingStateConstants.TRACKING_NORMAL && !modelError) {
            setShowPlacementHint(true);
            const timer = setTimeout(() => {
                setShowPlacementHint(false);
            }, 3000); // Hide after 3 seconds
            return () => clearTimeout(timer);
        }
    }, [isObjectPlaced, modelLoading, trackingState, modelError]);

    // Enhanced tracking health monitoring - REMOVED automatic reset that was placing objects
    useEffect(() => {
        const trackingHealthTimer = setInterval(() => {
            const timeSinceLastUpdate = Date.now() - lastTrackingUpdate;

            // If no tracking updates for 5 seconds and we're in a poor state
            if (timeSinceLastUpdate > 5000 && trackingQuality === 'poor') {
                console.log('Tracking health check: Poor tracking detected, suggesting reset');
            }

            // Only log tracking issues - don't auto-reset anymore
            if (timeSinceLastUpdate > 10000 && trackingLostCount > 5) {
                console.log('Long-term tracking loss detected. Consider manual reset.');
            }
        }, 2000); // Check every 2 seconds

        return () => clearInterval(trackingHealthTimer);
    }, [lastTrackingUpdate, trackingQuality, trackingLostCount]);

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? Colors.dark.background : Colors.light.background }}>
            {/* Top bar with back button and branding */}
            <View style={[styles.topBar, {
                backgroundColor: isDark ? Colors.dark.background : Colors.light.background,
                borderBottomColor: isDark ? Colors.dark.border : Colors.light.border
            }]}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => {
                        if (router.canGoBack()) {
                            router.back();
                        } else {
                            router.replace('/(tabs)/');
                        }
                    }}
                    accessibilityLabel="Back"
                >
                    <ArrowLeft size={26} color={isDark ? Colors.dark.text : Colors.light.text} />
                </TouchableOpacity>
                <View style={styles.brandingContainer}>
                    <View style={[styles.logoOuter, { backgroundColor: isDark ? Colors.primary + '20' : Colors.primary + '10' }]}>
                        <View style={[styles.logoInner, { backgroundColor: Colors.primary }]}>
                            <Text style={styles.logoText}>D</Text>
                        </View>
                    </View>
                    <Text style={[styles.brandText, { color: isDark ? Colors.dark.text : Colors.light.text }]}>Dream</Text>
                    <Text style={[styles.brandText, { color: Colors.primary }]}>Space</Text>
                    <Text style={[styles.productText, { color: isDark ? Colors.dark.secondaryText : Colors.light.secondaryText }]}> - {product.name}</Text>
                </View>
            </View>
            <View style={{ flex: 1 }}>
                <ViroARSceneNavigator
                    initialScene={{
                        scene: InitialScene
                    }}
                    worldAlignment="GravityAndHeading"
                    hdrEnabled={true}
                    pbrEnabled={true}
                    bloomEnabled={true}
                    shadowsEnabled={true}
                    multisamplingEnabled={true}
                    viroAppProps={{
                        object,
                        rotation,
                        scale,
                        setRotation,
                        setScale,
                        trackingState,
                        trackingReason,
                        setTrackingState,
                        setTrackingReason,
                        isObjectPlaced,
                        setIsObjectPlaced,
                        modelLoading,
                        setModelLoading,
                        modelError,
                        setModelError,
                        onModelError: handleModelError,
                        productModel: product.model3d?.url || null,
                        productName: product.name,
                        ambientIntensity,
                        directionalIntensity,
                        shadowOpacity,
                        shadowMapSize,
                        lightDirection,
                        showShadowQuad,
                        retryKey,
                        modelPosition,
                        setModelPosition,
                        updateModelPosition,
                        lightEstimate,
                        setLightEstimate,
                        trackingQuality,
                        setTrackingQuality,
                        planeCount,
                        setPlaneCount,
                        featurePointCount,
                        setFeaturePointCount,
                        trackingLostCount,
                        setTrackingLostCount,
                        lastTrackingUpdate,
                        setLastTrackingUpdate,
                        handlePinch,
                        loadingProgress,
                        setLoadingProgress,
                        isSurfaceDetected,
                        setIsSurfaceDetected,
                        isSurfaceAnchored,
                        setIsSurfaceAnchored
                    }}
                    style={{ flex: 1 }}
                />

                {/* Dynamic instruction overlay - hide when object is placed and tracking is good */}
                {(!isObjectPlaced || modelLoading || modelError || trackingState !== ViroTrackingStateConstants.TRACKING_NORMAL) && (
                    <View style={styles.instructionOverlay}>
                        <View style={[styles.instructionContainer, {
                            backgroundColor: isDark ? 'rgba(15, 20, 25, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                            borderColor: getInstructionColor(),
                            shadowColor: isDark ? Colors.dark.shadow : Colors.light.shadow
                        }]}>
                            <View style={styles.instructionContent}>
                                {modelLoading && (
                                    <ActivityIndicator
                                        size="small"
                                        color={getInstructionColor()}
                                        style={{ marginRight: 6 }}
                                    />
                                )}
                                {modelError && (
                                    <AlertCircle
                                        size={16}
                                        color={Colors.semantic.error.DEFAULT}
                                        style={{ marginRight: 6 }}
                                    />
                                )}
                                <Text
                                    style={[styles.instructionText, { color: getInstructionColor() }]}
                                    numberOfLines={2}
                                    ellipsizeMode="tail"
                                >
                                    {getInstructionText()}
                                </Text>

                                {/* Enhanced real-time progress bar with phase indicators */}
                                {modelLoading && (
                                    <View style={styles.progressContainer}>
                                        <View style={[styles.progressBar, {
                                            backgroundColor: isDark ? Colors.dark.border : Colors.light.border
                                        }]}>
                                            <View style={[styles.progressFill, {
                                                width: `${loadingProgress}%`,
                                                backgroundColor: getInstructionColor()
                                            }]} />
                                        </View>
                                        <Text style={[styles.progressText, { color: getInstructionColor() }]}>
                                            {loadingProgress < 85 ? 'Downloading from Vercel...' :
                                                loadingProgress < 95 ? 'Processing 3D model...' :
                                                    'Finalizing render...'}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        </View>

                        {/* Retry button for model loading errors */}
                        {modelError && (
                            <TouchableOpacity
                                style={[styles.retryButton, { backgroundColor: Colors.primary }]}
                                onPress={() => {
                                    setModelError(null);
                                    setIsObjectPlaced(false);
                                    setLoadingProgress(0);
                                    setRetryKey(prev => prev + 1);
                                    console.log(`Retrying to load ${product.name} model...`);
                                }}
                            >
                                <Text style={styles.retryButtonText}>Retry</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}

                {/* Brief hint when object is first placed AND model has loaded */}
                {showPlacementHint && !modelLoading && !modelError && (
                    <View style={styles.placementHintOverlay}>
                        <View style={[styles.placementHintContainer, {
                            backgroundColor: isDark ? 'rgba(15, 20, 25, 0.9)' : 'rgba(255, 255, 255, 0.95)',
                            shadowColor: isDark ? Colors.dark.shadow : Colors.light.shadow
                        }]}>
                            <Text style={[styles.placementHintText, { color: Colors.semantic.success.DEFAULT }]}>
                                🎉 {product.name} placed successfully! Ready for presentation.
                            </Text>
                        </View>
                    </View>
                )}

                {/* Enhanced tracking warning when quality is poor */}
                {trackingQuality === 'poor' && !isObjectPlaced && (
                    <View style={styles.trackingWarningOverlay}>
                        <View style={[styles.trackingWarningContainer, {
                            backgroundColor: isDark ? 'rgba(255, 193, 7, 0.95)' : 'rgba(255, 193, 7, 0.9)',
                            shadowColor: Colors.semantic.warning.DEFAULT
                        }]}>
                            <Text style={styles.trackingWarningIcon}>⚠️</Text>
                            <Text style={styles.trackingWarningText}>
                                For best demo results: Move device slowly in well-lit area
                            </Text>
                        </View>
                    </View>
                )}

                {/* Presentation mode indicator */}
                {trackingQuality === 'excellent' && isObjectPlaced && (
                    <View style={styles.presentationModeOverlay}>
                        <View style={[styles.presentationModeContainer, {
                            backgroundColor: isDark ? 'rgba(76, 175, 80, 0.95)' : 'rgba(76, 175, 80, 0.9)',
                            shadowColor: Colors.semantic.success.DEFAULT
                        }]}>
                            <Text style={styles.presentationModeIcon}>🎯</Text>
                            <Text style={styles.presentationModeText}>
                                Demo Ready - Excellent tracking quality!
                            </Text>
                        </View>
                    </View>
                )}

                {/* Shadow feature early access warning */}
                {showShadowQuad && isObjectPlaced && (
                    <View style={styles.shadowWarningOverlay}>
                        <View style={[styles.shadowWarningContainer, {
                            backgroundColor: isDark ? 'rgba(255, 152, 0, 0.95)' : 'rgba(255, 152, 0, 0.9)',
                            shadowColor: Colors.accent.orange
                        }]}>
                            <Text style={styles.shadowWarningIcon}>⚠️</Text>
                            <Text style={styles.shadowWarningText}>
                                Transparent ground with soft shadows - Early access
                            </Text>
                        </View>
                    </View>
                )}

                {/* Enhanced Scale indicator with limits feedback */}
                <View style={[styles.scaleIndicator, {
                    backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
                    borderColor: (Array.isArray(scale) && scale.length > 0 && (scale[0] <= 0.15 || scale[0] >= 4.8))
                        ? Colors.semantic.warning.DEFAULT
                        : (isDark ? Colors.dark.border : Colors.light.border)
                }]}>
                    <Text style={[styles.scaleText, {
                        color: (Array.isArray(scale) && scale.length > 0 && (scale[0] <= 0.15 || scale[0] >= 4.8))
                            ? Colors.semantic.warning.DEFAULT
                            : (isDark ? Colors.dark.text : Colors.light.text)
                    }]}>
                        Size: {Math.round((Array.isArray(scale) && scale.length > 0 ? scale[0] : 1) * 100)}%
                        {(Array.isArray(scale) && scale.length > 0 && scale[0] <= 0.15) && " (Min)"}
                        {(Array.isArray(scale) && scale.length > 0 && scale[0] >= 4.8) && " (Max)"}
                    </Text>
                </View>

                {/* Enhanced tracking status indicator */}
                <View style={[styles.trackingIndicator, {
                    backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
                    borderColor: isDark ? Colors.dark.border : Colors.light.border
                }]}>
                    <View style={[
                        styles.trackingDot,
                        {
                            backgroundColor: trackingQuality === 'excellent'
                                ? Colors.semantic.success.DEFAULT
                                : trackingQuality === 'good'
                                    ? Colors.primary
                                    : trackingQuality === 'fair'
                                        ? Colors.semantic.warning.DEFAULT
                                        : Colors.semantic.error.DEFAULT
                        }
                    ]} />
                    <View style={styles.trackingTextContainer}>
                        <Text style={[styles.trackingText, { color: isDark ? Colors.dark.text : Colors.light.text }]}>
                            {trackingState === ViroTrackingStateConstants.TRACKING_NORMAL
                                ? `${trackingQuality.charAt(0).toUpperCase() + trackingQuality.slice(1)} Tracking`
                                : trackingState === ViroTrackingStateConstants.TRACKING_LIMITED
                                    ? 'Limited Tracking'
                                    : 'No Tracking'}
                        </Text>
                    </View>
                </View>
                {/* Compact Surface detection info */}
                {!isObjectPlaced && isSurfaceDetected && (
                    <View style={[styles.planeInfoIndicator, {
                        backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
                        borderColor: isSurfaceAnchored ? Colors.primary : Colors.semantic.warning.DEFAULT,
                        borderWidth: 1,
                    }]}>
                        <View style={styles.planeInfoHeader}>
                            <Text style={[styles.planeInfoText, {
                                color: isSurfaceAnchored ? Colors.primary : Colors.semantic.warning.DEFAULT
                            }]}>
                                {isSurfaceAnchored ? "🎯 Anchored" : "📍 Detected"}
                            </Text>
                            <Text style={[styles.tapToPlaceText, { color: isDark ? Colors.dark.text : Colors.light.text }]}>
                                {isSurfaceAnchored
                                    ? "Tap to place"
                                    : "Tap to anchor"
                                }
                            </Text>
                        </View>
                    </View>
                )}
                {/* Context label */}
                <View style={styles.contextLabelContainer}>
                    <Text style={[styles.contextLabel, { color: isDark ? Colors.dark.text : Colors.light.text }]}>AR {product.name} Controls</Text>
                </View>

                {/* Horizontal Scrollable Control Panel */}
                <View style={[styles.controlPanelContainer, {
                    backgroundColor: isDark ? Colors.dark.card + 'F8' : Colors.light.card + 'F8',
                    borderColor: isDark ? Colors.dark.border : Colors.light.border,
                    shadowColor: isDark ? Colors.dark.shadow : Colors.light.shadow
                }]}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContent}
                        style={styles.controlScrollView}
                    >
                        {/* Rotate left */}
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => handleRotate('left')}
                            accessibilityLabel="Rotate Left"
                        >
                            <RotateCcw size={24} color={isDark ? Colors.primary : Colors.primaryDark} />
                            <Text style={[styles.iconButtonLabel, { color: isDark ? Colors.primary : Colors.primaryDark }]}>Rotate L</Text>
                        </TouchableOpacity>

                        {/* Rotate right */}
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => handleRotate('right')}
                            accessibilityLabel="Rotate Right"
                        >
                            <RotateCw size={24} color={isDark ? Colors.primary : Colors.primaryDark} />
                            <Text style={[styles.iconButtonLabel, { color: isDark ? Colors.primary : Colors.primaryDark }]}>Rotate R</Text>
                        </TouchableOpacity>

                        {/* Reset Position & Size */}
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={handleReset}
                            accessibilityLabel="Reset Position and Size"
                        >
                            <Reset size={24} color={isDark ? Colors.primary : Colors.primaryDark} />
                            <Text style={[styles.iconButtonLabel, { color: isDark ? Colors.primary : Colors.primaryDark }]}>Reset</Text>
                        </TouchableOpacity>

                        {/* Enhanced Tracking Reset */}
                        <TouchableOpacity
                            style={[styles.iconButton, trackingQuality === 'poor' && styles.activeButton]}
                            onPress={handleTrackingReset}
                            accessibilityLabel="Reset AR Tracking"
                        >
                            <View style={{
                                width: 24,
                                height: 24,
                                borderRadius: 12,
                                backgroundColor: trackingQuality === 'poor' ? Colors.semantic.warning.DEFAULT : (isDark ? Colors.dark.text : Colors.light.text),
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <Text style={{
                                    color: trackingQuality === 'poor' ? Colors.common.white : (isDark ? Colors.dark.background : Colors.light.background),
                                    fontWeight: 'bold',
                                    fontSize: 14
                                }}>T</Text>
                            </View>
                            <Text style={[styles.iconButtonLabel, { color: trackingQuality === 'poor' ? Colors.semantic.warning.DEFAULT : (isDark ? Colors.dark.text : Colors.light.text) }]}>Track</Text>
                        </TouchableOpacity>

                        {/* Scale Up with limit feedback */}
                        <TouchableOpacity
                            style={[styles.iconButton, (Array.isArray(scale) && scale.length > 0 && scale[0] >= 4.9) && { opacity: 0.5 }]}
                            onPress={() => handleScale('up')}
                            disabled={Array.isArray(scale) && scale.length > 0 && scale[0] >= 4.9}
                            accessibilityLabel="Scale Up"
                        >
                            <ZoomIn size={24} color={(Array.isArray(scale) && scale.length > 0 && scale[0] >= 4.9) ? (isDark ? Colors.dark.textSecondary : Colors.light.secondaryText) : (isDark ? Colors.primary : Colors.primaryDark)} />
                            <Text style={[styles.iconButtonLabel, { color: (Array.isArray(scale) && scale.length > 0 && scale[0] >= 4.9) ? (isDark ? Colors.dark.textSecondary : Colors.light.secondaryText) : (isDark ? Colors.primary : Colors.primaryDark) }]}>Zoom+</Text>
                        </TouchableOpacity>

                        {/* Scale Down with limit feedback */}
                        <TouchableOpacity
                            style={[styles.iconButton, (Array.isArray(scale) && scale.length > 0 && scale[0] <= 0.15) && { opacity: 0.5 }]}
                            onPress={() => handleScale('down')}
                            disabled={Array.isArray(scale) && scale.length > 0 && scale[0] <= 0.15}
                            accessibilityLabel="Scale Down"
                        >
                            <ZoomOut size={24} color={(Array.isArray(scale) && scale.length > 0 && scale[0] <= 0.15) ? (isDark ? Colors.dark.textSecondary : Colors.light.secondaryText) : (isDark ? Colors.primary : Colors.primaryDark)} />
                            <Text style={[styles.iconButtonLabel, { color: (Array.isArray(scale) && scale.length > 0 && scale[0] <= 0.15) ? (isDark ? Colors.dark.textSecondary : Colors.light.secondaryText) : (isDark ? Colors.primary : Colors.primaryDark) }]}>Zoom-</Text>
                        </TouchableOpacity>

                        {/* Reset Scale to 100% */}
                        <TouchableOpacity
                            style={[styles.iconButton, (Array.isArray(scale) && scale.length > 0 && Math.abs(scale[0] - 1.0) < 0.01) && styles.activeButton]}
                            onPress={handleScale100}
                            accessibilityLabel="Reset Scale to 100%"
                        >
                            <Target size={24} color={(Array.isArray(scale) && scale.length > 0 && Math.abs(scale[0] - 1.0) < 0.01) ? Colors.common.white : (isDark ? Colors.primary : Colors.primaryDark)} />
                            <Text style={[styles.iconButtonLabel, { color: (Array.isArray(scale) && scale.length > 0 && Math.abs(scale[0] - 1.0) < 0.01) ? Colors.common.white : (isDark ? Colors.primary : Colors.primaryDark) }]}>100%</Text>
                        </TouchableOpacity>

                        {/* Ambient Light Control */}
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => adjustAmbientLight(ambientIntensity < 500 ? 100 : -200)}
                            accessibilityLabel="Adjust Ambient Light"
                        >
                            <Lightbulb size={24} color={ambientIntensity > 400 ? Colors.accent.yellow : (isDark ? Colors.dark.text : Colors.light.text)} />
                            <Text style={[styles.iconButtonLabel, { color: ambientIntensity > 400 ? Colors.accent.yellow : (isDark ? Colors.dark.text : Colors.light.text) }]}>Ambient</Text>
                        </TouchableOpacity>

                        {/* Directional Light Control */}
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => adjustDirectionalLight(directionalIntensity < 2000 ? 500 : -1000)}
                            accessibilityLabel="Adjust Directional Light"
                        >
                            <Sun size={24} color={directionalIntensity > 1000 ? Colors.accent.orange : (isDark ? Colors.dark.text : Colors.light.text)} />
                            <Text style={[styles.iconButtonLabel, { color: directionalIntensity > 1000 ? Colors.accent.orange : (isDark ? Colors.dark.text : Colors.light.text) }]}>Light</Text>
                        </TouchableOpacity>

                        {/* Shadow Toggle */}
                        <TouchableOpacity
                            style={[styles.iconButton, showShadowQuad && styles.activeButton]}
                            onPress={() => setShowShadowQuad((v) => !v)}
                            accessibilityLabel="Toggle Shadow Visibility"
                        >
                            <View style={{
                                width: 24,
                                height: 24,
                                borderRadius: 12,
                                backgroundColor: showShadowQuad ? Colors.accent.orange : (isDark ? Colors.dark.text : Colors.light.text),
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <Text style={{
                                    color: showShadowQuad ? Colors.common.white : (isDark ? Colors.dark.background : Colors.light.background),
                                    fontWeight: 'bold',
                                    fontSize: 16
                                }}>S</Text>
                            </View>
                            <Text style={[styles.iconButtonLabel, { color: showShadowQuad ? Colors.accent.orange : (isDark ? Colors.dark.text : Colors.light.text) }]}>Shadows</Text>
                        </TouchableOpacity>

                        {/* Shadow Opacity Control - only show when shadows are enabled */}
                        {showShadowQuad && (
                            <TouchableOpacity
                                style={styles.iconButton}
                                onPress={() => adjustShadowOpacity(shadowOpacity < 0.7 ? 0.2 : -0.4)}
                                accessibilityLabel="Adjust Shadow Opacity"
                            >
                                <View style={{
                                    width: 24,
                                    height: 24,
                                    borderRadius: 4,
                                    backgroundColor: isDark ? Colors.dark.text : Colors.light.text,
                                    opacity: shadowOpacity,
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <Text style={{
                                        color: isDark ? Colors.dark.background : Colors.light.background,
                                        fontWeight: 'bold',
                                        fontSize: 12
                                    }}>O</Text>
                                </View>
                                <Text style={[styles.iconButtonLabel, { color: isDark ? Colors.dark.text : Colors.light.text }]}>Opacity</Text>
                            </TouchableOpacity>
                        )}
                    </ScrollView>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 8,
        borderBottomWidth: 1,
        zIndex: 10,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 4,
    },
    backButton: {
        padding: 8,
        marginRight: 8,
        borderRadius: 8,
    },
    brandingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    logoOuter: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    logoInner: {
        width: 20,
        height: 20,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoText: {
        fontSize: 14,
        fontWeight: '800',
        color: 'white',
        textAlign: 'center',
    },
    brandText: {
        fontSize: 20,
        fontWeight: 'bold',
        marginRight: 2,
    },
    productText: {
        fontSize: 16,
        fontWeight: '600',
        fontStyle: 'italic',
    },
    contextLabelContainer: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 110,
        alignItems: 'center',
        zIndex: 20,
    },
    contextLabel: {
        fontSize: 16,
        fontWeight: '600',
        letterSpacing: 0.5,
        marginBottom: 4,
        paddingHorizontal: 12,
        paddingVertical: 2,
        borderRadius: 8,
        backgroundColor: 'rgba(0,0,0,0.05)',
    },
    controlPanelContainer: {
        position: 'absolute',
        bottom: 30,
        left: 20,
        right: 20,
        borderRadius: 20,
        borderWidth: 1,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
        elevation: 8,
        maxHeight: 80,
    },
    controlScrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 12,
        paddingVertical: 12,
        alignItems: 'center',
        gap: 8,
    },
    iconButton: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 12,
        marginHorizontal: 4,
        backgroundColor: 'transparent',
        minWidth: 64,
        minHeight: 56,
    },
    activeButton: {
        backgroundColor: Colors.primary,
        shadowColor: Colors.primary,
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 4,
    },
    iconButtonLabel: {
        fontSize: 12,
        fontWeight: '600',
        marginTop: 2,
    },
    instructionOverlay: {
        position: 'absolute',
        top: 20,
        left: 20,
        right: 20,
        alignItems: 'center',
        zIndex: 30,
    },
    instructionContainer: {
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 16,
        borderWidth: 1,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 6,
        maxWidth: '80%',
        minHeight: 45,
    },
    instructionContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        flexWrap: 'wrap',
    },
    instructionText: {
        fontSize: 12,
        fontWeight: '600',
        textAlign: 'center',
        letterSpacing: 0.2,
        flexShrink: 1,
    },
    trackingIndicator: {
        position: 'absolute',
        top: 80,
        right: 20,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        zIndex: 25,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 4,
    },
    trackingDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 6,
    },
    trackingText: {
        fontSize: 11,
        fontWeight: '600',
    },
    trackingTextContainer: {
        flexDirection: 'column',
        alignItems: 'flex-start',
    },
    trackingSubText: {
        fontSize: 9,
        fontWeight: '500',
        marginTop: 1,
    },
    scaleIndicator: {
        position: 'absolute',
        top: 80,
        left: 20,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        zIndex: 25,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 4,
    },
    scaleText: {
        fontSize: 11,
        fontWeight: '600',
    },
    retryButton: {
        marginTop: 12,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 12,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
    },
    retryButtonText: {
        color: Colors.common.white,
        fontSize: 14,
        fontWeight: '700',
        textAlign: 'center',
    },
    placementHintOverlay: {
        position: 'absolute',
        top: 20,
        left: 20,
        right: 20,
        alignItems: 'center',
        zIndex: 35,
    },
    placementHintContainer: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 24,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 6,
    },
    placementHintText: {
        fontSize: 14,
        fontWeight: '700',
        textAlign: 'center',
        letterSpacing: 0.3,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    errorText: {
        fontSize: 24,
        fontWeight: 'bold',
        marginVertical: 16,
        textAlign: 'center',
    },
    errorSubText: {
        fontSize: 16,
        marginBottom: 24,
        textAlign: 'center',
        paddingHorizontal: 16,
        lineHeight: 24,
    },
    backButtonText: {
        color: Colors.common.white,
        fontSize: 16,
        fontWeight: '700',
    },
    shadowWarningOverlay: {
        position: 'absolute',
        top: 10,  // Moved closer to top - reduced from 80 to 10
        left: 20,
        right: 20,
        alignItems: 'center',
        zIndex: 40,
    },
    shadowWarningContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 10,  // Reduced padding from 16 to 10
        paddingVertical: 4,     // Reduced padding from 8 to 4
        borderRadius: 16,       // Smaller border radius from 20 to 16
        shadowOffset: { width: 0, height: 2 },  // Reduced shadow
        shadowOpacity: 0.2,     // Reduced shadow opacity from 0.3 to 0.2
        shadowRadius: 4,        // Reduced shadow radius from 8 to 4
        elevation: 4,           // Reduced elevation from 6 to 4
        maxWidth: '80%',        // Smaller max width from 90% to 80%
    },
    shadowWarningIcon: {
        fontSize: 12,  // Smaller icon from 16 to 12
        marginRight: 4, // Reduced margin from 8 to 4
    },
    shadowWarningText: {
        fontSize: 10,   // Smaller text from 12 to 10
        fontWeight: '600',
        color: Colors.common.white,
        textAlign: 'center',
        letterSpacing: 0.1,  // Reduced letter spacing from 0.2 to 0.1
    },
    trackingWarningOverlay: {
        position: 'absolute',
        top: 50,
        left: 20,
        right: 20,
        alignItems: 'center',
        zIndex: 45,
    },
    trackingWarningContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 18,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
        maxWidth: '85%',
    },
    trackingWarningIcon: {
        fontSize: 14,
        marginRight: 6,
    },
    trackingWarningText: {
        fontSize: 11,
        fontWeight: '600',
        color: Colors.common.white,
        textAlign: 'center',
        letterSpacing: 0.1,
    },
    planeInfoIndicator: {
        position: 'absolute',
        top: 140,
        left: 20,
        flexDirection: 'column',
        alignItems: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        zIndex: 25,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        maxWidth: 200,
    },
    planeInfoText: {
        fontSize: 9,
        fontWeight: '600',
    },
    planeInfoHeader: {
        flexDirection: 'column',
        alignItems: 'flex-start',
        marginBottom: 2,
    },
    tapToPlaceText: {
        fontSize: 10,
        fontWeight: '600',
        marginTop: 1,
        letterSpacing: 0.1,
    },
    planeInfoSubText: {
        fontSize: 9,
        fontWeight: '500',
        marginTop: 1,
    },
    presentationModeOverlay: {
        position: 'absolute',
        top: 30,
        left: 20,
        right: 20,
        alignItems: 'center',
        zIndex: 50,
    },
    presentationModeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 6,
        maxWidth: '90%',
    },
    presentationModeIcon: {
        fontSize: 16,
        marginRight: 8,
    },
    presentationModeText: {
        fontSize: 13,
        fontWeight: '700',
        color: Colors.common.white,
        textAlign: 'center',
        letterSpacing: 0.2,
    },
    progressContainer: {
        marginTop: 4,
        width: '100%',
        alignItems: 'center',
        maxWidth: 160,
    },
    progressBar: {
        width: '100%',
        height: 2,
        borderRadius: 1,
        overflow: 'hidden',
        marginBottom: 2,
    },
    progressFill: {
        height: '100%',
        borderRadius: 1,
    },
    progressText: {
        fontSize: 9,
        fontWeight: '500',
        opacity: 0.8,
    },
});