import React, { useState, useRef, useEffect } from "react";
import { StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../../context/ThemeContext";
import { useToast } from "../../../components/ui/Toast/ToastManager";
import Colors from "../../../constants/Colors";
import { ArrowLeft, RotateCcw, RotateCw, Armchair, AlertCircle, Move3D, RotateCw as Rotate3D, Sun, Lightbulb, ZoomIn, ZoomOut, RotateCcw as Reset } from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useProductStore } from "../../../store/productStore";
import { Product } from "../../../types/index";
import {
    ViroARScene,
    ViroText,
    ViroTrackingStateConstants,
    ViroARSceneNavigator,
    ViroTrackingReason,
    ViroScene,
    ViroBox,
    ViroMaterials,
    ViroAnimations,
    Viro3DObject,
    ViroAmbientLight,
    ViroARPlaneSelector,
    ViroDirectionalLight,
    ViroQuad
} from "@viro-community/react-viro";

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
    trackingState: string;
    trackingReason: any;
    setTrackingState: (state: string) => void;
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
    const onModelError = data.onModelError || ((event: any) => {
        console.error("Model loading error:", event);
    });
    const productModel = data.productModel;
    const productName = data.productName;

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
    };

    const onObjectClick = (updateMap: any) => {
        if (!isObjectPlaced) {
            setIsObjectPlaced(true);
        }
    };

    const onModelLoadStart = () => {
        setModelLoading(true);
        setModelError(null);
    };

    const onModelLoadEnd = () => {
        setModelLoading(false);
    };

    // Determine model source - only use product model link, no fallback
    const getModelSource = () => {
        if (!productModel) {
            // No model available for this product
            return null;
        }
        return { uri: productModel };
    };

    const modelSource = getModelSource();

    return (
        <ViroARScene onTrackingUpdated={onTrackingUpdated}>
            {/* Ambient light simulates overall room brightness */}
            <ViroAmbientLight color="#ffffff" intensity={ambientIntensity} />
            {/* Directional light simulates sunlight/window, casts shadow */}
            <ViroDirectionalLight
                color="#ffffff"
                direction={lightDirection}
                castsShadow={true}
                shadowMapSize={shadowMapSize}
                shadowNearZ={0.1}
                shadowFarZ={10}
                shadowOpacity={shadowOpacity}
                intensity={directionalIntensity}
                influenceBitMask={1}
            />
            <ViroARPlaneSelector
                minHeight={0.15}
                minWidth={0.15}
                alignment="Horizontal"
                maxPlanes={5}
                onPlaneSelected={(anchorMap) => {
                    if (!isObjectPlaced && trackingState === ViroTrackingStateConstants.TRACKING_NORMAL) {
                        setIsObjectPlaced(true);
                        console.log("Surface detected and object placed automatically!");
                    }
                }}
            >
                {/* Enhanced surface detection indicators */}
                {trackingState === ViroTrackingStateConstants.TRACKING_NORMAL && !isObjectPlaced && (
                    <>
                        {/* Main center indicator */}
                        <ViroQuad
                            position={[0, 0.001, 0]}
                            rotation={[-90, 0, 0]}
                            width={0.3}
                            height={0.3}
                            materials={["planeHighlight"]}
                            opacity={0.8}
                            ignoreEventHandling={true}
                            animation={{
                                name: "pulse",
                                run: true,
                                loop: true,
                            }}
                        />
                        {/* Corner indicators for better surface visualization */}
                        <ViroQuad
                            position={[0.2, 0.001, 0.2]}
                            rotation={[-90, 0, 0]}
                            width={0.1}
                            height={0.1}
                            materials={["planeHighlight"]}
                            opacity={0.4}
                            ignoreEventHandling={true}
                        />
                        <ViroQuad
                            position={[-0.2, 0.001, 0.2]}
                            rotation={[-90, 0, 0]}
                            width={0.1}
                            height={0.1}
                            materials={["planeHighlight"]}
                            opacity={0.4}
                            ignoreEventHandling={true}
                        />
                        <ViroQuad
                            position={[0.2, 0.001, -0.2]}
                            rotation={[-90, 0, 0]}
                            width={0.1}
                            height={0.1}
                            materials={["planeHighlight"]}
                            opacity={0.4}
                            ignoreEventHandling={true}
                        />
                        <ViroQuad
                            position={[-0.2, 0.001, -0.2]}
                            rotation={[-90, 0, 0]}
                            width={0.1}
                            height={0.1}
                            materials={["planeHighlight"]}
                            opacity={0.4}
                            ignoreEventHandling={true}
                        />
                    </>
                )}

                {/* Shadow receiving quad (better configured for shadows) */}
                <ViroQuad
                    position={[0, 0, 0]}
                    rotation={[-90, 0, 0]}
                    width={1.2}
                    height={1.2}
                    materials={["shadowReceiver"]}
                    opacity={showShadowQuad ? 0.3 : 0.01}
                    ignoreEventHandling={true}
                    lightReceivingBitMask={1}
                />
                {/* Only render 3D object if model source is available */}
                {modelSource && (
                    <Viro3DObject
                        source={modelSource}
                        position={[0, 0, 0]}
                        scale={((Array.isArray(scale) && scale.length === 3 && scale.every((v) => typeof v === "number" && !isNaN(v))) ? scale : [1, 1, 1]) as [number, number, number]}
                        type="GLB"
                        dragType="FixedToWorld"
                        onDrag={() => { }}
                        rotation={((Array.isArray(rotation) && rotation.length === 3 && rotation.every((v) => typeof v === "number" && !isNaN(v))) ? rotation : [0, 0, 0]) as [number, number, number]}
                        onRotate={(_rotateState, rotationFactor, _source) => {
                            if (
                                Array.isArray(rotationFactor) &&
                                rotationFactor.length === 3 &&
                                rotationFactor.every((v) => typeof v === "number" && !isNaN(v))
                            ) {
                                setRotation(rotationFactor);
                            }
                        }}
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
                    />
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
    const toast = useToast();

    // Find the product based on the passed ID
    const product = products.find((p: Product) => p._id === productId);

    const [object, setObject] = useState(product?.name || "furniture");
    const [rotation, setRotation] = useState([0, 0, 0]);
    const [scale, setScale] = useState([1, 1, 1]); // Start with original size
    const [trackingState, setTrackingState] = useState(ViroTrackingStateConstants.TRACKING_UNAVAILABLE);
    const [trackingReason, setTrackingReason] = useState<any>(null);
    const [isObjectPlaced, setIsObjectPlaced] = useState(false);
    const [modelLoading, setModelLoading] = useState(false);
    const [modelError, setModelError] = useState<string | null>(null);
    const [showPlacementHint, setShowPlacementHint] = useState(false);

    // --- Enhanced Lighting & Shadow Controls ---
    const [ambientIntensity, setAmbientIntensity] = useState(300);
    const [directionalIntensity, setDirectionalIntensity] = useState(1500); // Increased for better shadows
    const [shadowOpacity, setShadowOpacity] = useState(0.8); // Increased for visible shadows
    const [shadowMapSize, setShadowMapSize] = useState(2048);
    const [showShadowQuad, setShowShadowQuad] = useState(false); // Debug toggle
    // Directional light angle: [x, y, z] (adjusted for better shadow casting)
    const [lightDirection, setLightDirection] = useState([0, -1, -0.5]);

    // If product not found, show error
    if (!product) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? Colors.dark.background : Colors.light.background }}>
                <View style={styles.errorContainer}>
                    <AlertCircle size={48} color={Colors.common.error} />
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

    // If product doesn't have AR model, show error with toast
    if (!product.model3d?.url) {
        toast.show(`${product.name} doesn't have a 3D model available`, "error", 4000);
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? Colors.dark.background : Colors.light.background }}>
                <View style={styles.errorContainer}>
                    <AlertCircle size={48} color={Colors.common.error} />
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

    // Handle model loading errors with toast
    const handleModelError = (event: any) => {
        setModelLoading(false);
        const errorMessage = `Failed to load ${product.name} model. Please check your connection.`;
        setModelError(errorMessage);
        toast.show(errorMessage, "error", 5000);
        console.error("Model loading error:", event);
    };

    // Get dynamic instruction text based on current state
    const getInstructionText = () => {
        if (modelError) {
            return "Model failed to load. Please try again.";
        }
        if (modelLoading) {
            return `Loading ${product.name} model...`;
        }
        if (trackingState === ViroTrackingStateConstants.TRACKING_UNAVAILABLE) {
            return "Starting AR camera...";
        }
        if (trackingState === ViroTrackingStateConstants.TRACKING_LIMITED) {
            return "Move your device slowly to detect surfaces";
        }
        if (trackingState === ViroTrackingStateConstants.TRACKING_NORMAL && !isObjectPlaced) {
            return `Point camera at floor to auto-place ${product.name}`;
        }
        if (trackingState === ViroTrackingStateConstants.TRACKING_NORMAL && isObjectPlaced) {
            return "Drag to move, pinch to scale, use controls below";
        }
        return "AR tracking lost. Slowly move your device to regain tracking.";
    };

    const getInstructionColor = () => {
        if (modelError) return '#FF4444';
        if (trackingState === ViroTrackingStateConstants.TRACKING_NORMAL) {
            return Colors.primary;
        }
        return isDark ? Colors.dark.text : Colors.light.text;
    };

    // Rotate handlers
    const handleRotate = (direction: 'left' | 'right') => {
        setRotation(prev => {
            const delta = direction === 'left' ? -15 : 15;
            // Only rotate Y axis
            return [prev[0], (prev[1] + delta) % 360, prev[2]];
        });
    };

    // Scale handlers
    const handleScale = (direction: 'up' | 'down') => {
        setScale(prev => {
            const delta = direction === 'up' ? 0.1 : -0.1;
            const newScale = Math.max(0.2, Math.min(3.0, prev[0] + delta)); // Limit scale between 0.2x and 3x
            return [newScale, newScale, newScale];
        });
    };

    // Reset handlers
    const handleReset = () => {
        setRotation([0, 0, 0]);
        setScale([1, 1, 1]);
        setIsObjectPlaced(false);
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

    // Show placement hint when object is first placed
    useEffect(() => {
        if (isObjectPlaced && trackingState === ViroTrackingStateConstants.TRACKING_NORMAL) {
            setShowPlacementHint(true);
            const timer = setTimeout(() => {
                setShowPlacementHint(false);
            }, 3000); // Hide after 3 seconds
            return () => clearTimeout(timer);
        }
    }, [isObjectPlaced, trackingState]);

    // Auto-place object when good surface is detected
    useEffect(() => {
        if (!isObjectPlaced &&
            trackingState === ViroTrackingStateConstants.TRACKING_NORMAL &&
            !modelLoading &&
            !modelError &&
            product.model3d?.url) {
            // Delay automatic placement by 2 seconds to ensure stable tracking
            const autoPlaceTimer = setTimeout(() => {
                if (!isObjectPlaced && trackingState === ViroTrackingStateConstants.TRACKING_NORMAL) {
                    setIsObjectPlaced(true);
                    toast.show(`${product.name} placed automatically!`, "success", 2000);
                }
            }, 2000);
            return () => clearTimeout(autoPlaceTimer);
        }
    }, [trackingState, isObjectPlaced, modelLoading, modelError, product.model3d?.url, product.name, toast]);

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? Colors.dark.background : Colors.light.background }}>
            {/* Top bar with back button and branding */}
            <View style={[styles.topBar, { backgroundColor: isDark ? Colors.dark.background : Colors.light.background, borderBottomColor: isDark ? Colors.dark.border : Colors.light.border }]}>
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
                        showShadowQuad
                    }}
                    style={{ flex: 1 }}
                />

                {/* Dynamic instruction overlay - hide when object is placed and tracking is good */}
                {(!isObjectPlaced || modelLoading || modelError || trackingState !== ViroTrackingStateConstants.TRACKING_NORMAL) && (
                    <View style={styles.instructionOverlay}>
                        <View style={[styles.instructionContainer, {
                            backgroundColor: isDark ? 'rgba(0,0,0,0.85)' : 'rgba(255,255,255,0.95)',
                            borderColor: getInstructionColor()
                        }]}>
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
                                    color="#FF4444"
                                    style={{ marginRight: 6 }}
                                />
                            )}
                            <Text style={[styles.instructionText, { color: getInstructionColor() }]}>
                                {getInstructionText()}
                            </Text>
                        </View>

                        {/* Retry button for model loading errors */}
                        {modelError && (
                            <TouchableOpacity
                                style={[styles.retryButton, { backgroundColor: Colors.primary }]}
                                onPress={() => {
                                    setModelError(null);
                                    setIsObjectPlaced(false);
                                    // Force re-render by resetting rotation
                                    setRotation([0, 0, 0]);
                                    toast.show(`Retrying to load ${product.name} model...`, "info", 3000);
                                }}
                            >
                                <Text style={styles.retryButtonText}>Retry</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}

                {/* Brief hint when object is first placed */}
                {showPlacementHint && (
                    <View style={styles.placementHintOverlay}>
                        <View style={[styles.placementHintContainer, {
                            backgroundColor: isDark ? 'rgba(0,0,0,0.75)' : 'rgba(255,255,255,0.9)',
                        }]}>
                            <Text style={[styles.placementHintText, { color: Colors.primary }]}>
                                ✓ {product.name} placed! Use controls below to adjust
                            </Text>
                        </View>
                    </View>
                )}

                {/* Scale indicator */}
                <View style={[styles.scaleIndicator, { backgroundColor: isDark ? Colors.dark.background : Colors.light.background }]}>
                    <Text style={[styles.scaleText, { color: isDark ? Colors.dark.text : Colors.light.text }]}>
                        Size: {Math.round(scale[0] * 100)}%
                    </Text>
                </View>

                {/* Tracking status indicator */}
                <View style={[styles.trackingIndicator, { backgroundColor: isDark ? Colors.dark.background : Colors.light.background }]}>
                    <View style={[
                        styles.trackingDot,
                        {
                            backgroundColor: trackingState === ViroTrackingStateConstants.TRACKING_NORMAL
                                ? '#4CAF50'
                                : trackingState === ViroTrackingStateConstants.TRACKING_LIMITED
                                    ? '#FF9800'
                                    : '#F44336'
                        }
                    ]} />
                    <Text style={[styles.trackingText, { color: isDark ? Colors.dark.text : Colors.light.text }]}>
                        {trackingState === ViroTrackingStateConstants.TRACKING_NORMAL
                            ? 'Tracking Good'
                            : trackingState === ViroTrackingStateConstants.TRACKING_LIMITED
                                ? 'Tracking Limited'
                                : 'No Tracking'}
                    </Text>
                </View>
                {/* Context label */}
                <View style={styles.contextLabelContainer}>
                    <Text style={[styles.contextLabel, { color: isDark ? Colors.dark.text : Colors.light.text }]}>AR {product.name} Controls</Text>
                </View>

                {/* Horizontal Scrollable Control Panel */}
                <View style={[styles.controlPanelContainer, { backgroundColor: isDark ? Colors.dark.card + 'F2' : Colors.light.card + 'F2', borderColor: isDark ? Colors.dark.border : Colors.light.border }]}>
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

                        {/* Scale Up */}
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => handleScale('up')}
                            accessibilityLabel="Scale Up"
                        >
                            <ZoomIn size={24} color={isDark ? Colors.primary : Colors.primaryDark} />
                            <Text style={[styles.iconButtonLabel, { color: isDark ? Colors.primary : Colors.primaryDark }]}>Bigger</Text>
                        </TouchableOpacity>

                        {/* Scale Down */}
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => handleScale('down')}
                            accessibilityLabel="Scale Down"
                        >
                            <ZoomOut size={24} color={isDark ? Colors.primary : Colors.primaryDark} />
                            <Text style={[styles.iconButtonLabel, { color: isDark ? Colors.primary : Colors.primaryDark }]}>Smaller</Text>
                        </TouchableOpacity>

                        {/* Ambient Light Control */}
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => adjustAmbientLight(ambientIntensity < 500 ? 100 : -200)}
                            accessibilityLabel="Adjust Ambient Light"
                        >
                            <Lightbulb size={24} color={ambientIntensity > 400 ? '#FFD700' : (isDark ? Colors.dark.text : Colors.light.text)} />
                            <Text style={[styles.iconButtonLabel, { color: ambientIntensity > 400 ? '#FFD700' : (isDark ? Colors.dark.text : Colors.light.text) }]}>Ambient</Text>
                        </TouchableOpacity>

                        {/* Directional Light Control */}
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => adjustDirectionalLight(directionalIntensity < 2000 ? 500 : -1000)}
                            accessibilityLabel="Adjust Directional Light"
                        >
                            <Sun size={24} color={directionalIntensity > 1000 ? '#FF6B35' : (isDark ? Colors.dark.text : Colors.light.text)} />
                            <Text style={[styles.iconButtonLabel, { color: directionalIntensity > 1000 ? '#FF6B35' : (isDark ? Colors.dark.text : Colors.light.text) }]}>Light</Text>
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
                                backgroundColor: showShadowQuad ? '#FF9500' : (isDark ? Colors.dark.text : Colors.light.text),
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <Text style={{
                                    color: showShadowQuad ? '#fff' : (isDark ? Colors.dark.background : Colors.light.background),
                                    fontWeight: 'bold',
                                    fontSize: 16
                                }}>S</Text>
                            </View>
                            <Text style={[styles.iconButtonLabel, { color: showShadowQuad ? '#fff' : (isDark ? Colors.dark.text : Colors.light.text) }]}>Shadow</Text>
                        </TouchableOpacity>

                        {/* Shadow Opacity Control */}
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
    },
    backButton: {
        padding: 8,
        marginRight: 8,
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
        backgroundColor: 'rgba(0,0,0,0.04)',
    },
    controlPanelContainer: {
        position: 'absolute',
        bottom: 30,
        left: 20,
        right: 20,
        borderRadius: 20,
        borderWidth: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 4,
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
        shadowOpacity: 0.18,
        shadowRadius: 8,
        elevation: 2,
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
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 0,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 5,
        maxWidth: '85%',
    },
    instructionText: {
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
        letterSpacing: 0.2,
    },
    trackingIndicator: {
        position: 'absolute',
        top: 80,
        right: 20,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 15,
        zIndex: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    trackingDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 4,
    },
    trackingText: {
        fontSize: 10,
        fontWeight: '500',
        color: '#fff',
    },
    scaleIndicator: {
        position: 'absolute',
        top: 80,
        left: 20,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 15,
        zIndex: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    scaleText: {
        fontSize: 10,
        fontWeight: '500',
        color: '#fff',
    },
    retryButton: {
        marginTop: 8,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 2,
    },
    retryButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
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
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 4,
    },
    placementHintText: {
        fontSize: 13,
        fontWeight: '600',
        textAlign: 'center',
        letterSpacing: 0.2,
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
    },
    backButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
