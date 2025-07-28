import React, { useState, useRef, useEffect } from "react";
import { StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import Colors from "../constants/Colors";
import { ArrowLeft, RotateCcw, RotateCw, Armchair, AlertCircle, Move3D, RotateCw as Rotate3D, Sun, Lightbulb } from "lucide-react-native";
import { router } from "expo-router";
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

// const HelloWorldSceneAR = () => {
//     const [text, setText] = useState("Initializing AR...");
//     const [isReady, setIsReady] = useState(false);

//     // Add a delay to ensure components are fully mounted
//     useEffect(() => {
//         const timer = setTimeout(() => {
//             setIsReady(true);
//         }, 1000); // 1 second delay

//         return () => clearTimeout(timer);
//     }, []);

//     function onInitialized(state: any, reason: ViroTrackingReason) {
//         console.log("guncelleme", state, reason);
//         if (state === ViroTrackingStateConstants.TRACKING_NORMAL) {
//             setText("Hello World!");
//         } else if (state === ViroTrackingStateConstants.TRACKING_UNAVAILABLE) {
//             setText("AR Tracking Unavailable");
//         }
//     }

//     return (
//         <ViroARScene onTrackingUpdated={onInitialized}>
//             {isReady && (
//                 <ViroText
//                     text={text}
//                     scale={[0.5, 0.5, 0.5]}
//                     position={[0, 0, -1]}
//                     style={styles.helloWorldTextStyle}
//                 />
//             )}
//         </ViroARScene>
//     );
// };

// Initialize materials and animations once outside the component
ViroMaterials.createMaterials({
    wood: {
        diffuseTexture: require("../assets/wood.jpeg"),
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
}

interface InitialSceneProps {
    sceneNavigator?: any;
    arSceneNavigator?: any;
    [key: string]: any;
}

const InitialScene = (props?: InitialSceneProps): JSX.Element => {
    let data = props?.sceneNavigator?.viroAppProps || { object: "bed" };
    const rotation = data.rotation || [0, 0, 0];
    const setRotation = data.setRotation || (() => { });
    const trackingState = data.trackingState;
    const setTrackingState = data.setTrackingState || (() => { });
    const setTrackingReason = data.setTrackingReason || (() => { });
    const isObjectPlaced = data.isObjectPlaced || false;
    const setIsObjectPlaced = data.setIsObjectPlaced || (() => { });
    const setModelLoading = data.setModelLoading || (() => { });
    const setModelError = data.setModelError || (() => { });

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

    const onModelError = (event: any) => {
        setModelLoading(false);
        setModelError("Failed to load 3D model. Please check your connection.");
        console.error("Model loading error:", event);
    };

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
                minHeight={0.3}
                minWidth={0.3}
                onPlaneSelected={onObjectClick}
            >
                {/* Visual plane indicator - shows where user can tap */}
                {trackingState === ViroTrackingStateConstants.TRACKING_NORMAL && !isObjectPlaced && (
                    <ViroQuad
                        position={[0, 0.001, 0]}
                        rotation={[-90, 0, 0]}
                        width={0.4}
                        height={0.4}
                        materials={["planeHighlight"]}
                        opacity={0.6}
                        ignoreEventHandling={true}
                        animation={{
                            name: "pulse",
                            run: true,
                            loop: true,
                        }}
                    />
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
                <Viro3DObject
                    source={require("../assets/models/chair.glb")}
                    position={[0, 0, 0]}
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
                            console.log('Chair clicked!!');
                        }
                    }}
                    onLoadStart={onModelLoadStart}
                    onLoadEnd={onModelLoadEnd}
                    onError={onModelError}
                    lightReceivingBitMask={1}
                    shadowCastingBitMask={1}
                />
            </ViroARPlaneSelector>
        </ViroARScene>
    );
}

export default () => {
    const [object, setObject] = useState("chair");
    const [rotation, setRotation] = useState([0, 0, 0]);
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
    const { isDark } = useTheme();

    // Get dynamic instruction text based on current state
    const getInstructionText = () => {
        if (modelError) {
            return "Model failed to load. Please try again.";
        }
        if (modelLoading) {
            return `Loading chair model...`;
        }
        if (trackingState === ViroTrackingStateConstants.TRACKING_UNAVAILABLE) {
            return "Starting AR camera...";
        }
        if (trackingState === ViroTrackingStateConstants.TRACKING_LIMITED) {
            return "Move your device slowly to scan the floor";
        }
        if (trackingState === ViroTrackingStateConstants.TRACKING_NORMAL && !isObjectPlaced) {
            return `Tap a flat surface to place chair`;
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

    // Reset object placement when switching objects
    const handleObjectChange = (newObject: string) => {
        setObject(newObject);
        setIsObjectPlaced(false);
        setModelError(null);
        setRotation([0, 0, 0]);
        setShowPlacementHint(false);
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
                        setRotation,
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
                                ✓ Chair placed! Use controls below to adjust
                            </Text>
                        </View>
                    </View>
                )}

                {/* Tracking status indicator */}
                <View style={styles.trackingIndicator}>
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
                    <Text style={[styles.contextLabel, { color: isDark ? Colors.dark.text : Colors.light.text }]}>AR Chair Controls</Text>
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

                        {/* Reset Position */}
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => {
                                setRotation([0, 0, 0]);
                                setIsObjectPlaced(false);
                            }}
                            accessibilityLabel="Reset Position"
                        >
                            <Move3D size={24} color={isDark ? Colors.primary : Colors.primaryDark} />
                            <Text style={[styles.iconButtonLabel, { color: isDark ? Colors.primary : Colors.primaryDark }]}>Reset</Text>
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
};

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
    controlPanel: {
        position: 'absolute',
        bottom: 30,
        left: 20,
        right: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderRadius: 20,
        borderWidth: 1,
        padding: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 4,
        alignItems: 'center',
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
    button: {
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        flex: 1,
        marginHorizontal: 5,
        alignItems: 'center',
    },
    buttonText: {
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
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
        backgroundColor: 'rgba(0,0,0,0.7)',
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
});
