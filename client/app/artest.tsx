import React, { useState, useRef, useEffect } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import Colors from "../constants/Colors";
import { ArrowLeft, RotateCcw, RotateCw, BedDouble, Armchair } from "lucide-react-native";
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
    Viro3DObject,
    ViroAmbientLight,
    ViroARPlaneSelector,
    ViroDirectionalLight, // <-- add import
    ViroQuad // <-- add import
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

interface ViroAppProps {
    object: string;
}

interface InitialSceneProps {
    sceneNavigator?: any;
    arSceneNavigator?: any;
    [key: string]: any;
}

const InitialScene = (props?: InitialSceneProps): JSX.Element => {
    let data = props?.sceneNavigator?.viroAppProps || { object: "bed" };
    const rotation = data.rotation || [0, 0, 0];
    const setRotation = data.setRotation || (() => {});
    // --- Lighting & Shadow Tuning Props ---
    const ambientIntensity = data.ambientIntensity ?? 300;
    const directionalIntensity = data.directionalIntensity ?? 900;
    const shadowOpacity = data.shadowOpacity ?? 0.5;
    const shadowMapSize = data.shadowMapSize ?? 2048;
    const lightDirection = data.lightDirection ?? [0, -0.7, -0.7];
    const showShadowQuad = data.showShadowQuad ?? false;

    ViroMaterials.createMaterials({
        wood: {
            diffuseTexture: require("../assets/wood.jpeg"),
        },
        shadowReceiver: {
            lightingModel: "Lambert",
            diffuseColor: "#ffffff",
            // For even more realism, add a soft shadow PNG:
            // diffuseTexture: require("../assets/images/soft-shadow.png"),
        },
    });

    return (
        <ViroARScene>
            {/* Ambient light simulates overall room brightness */}
            <ViroAmbientLight color="#ffffff" intensity={ambientIntensity} />
            {/* Directional light simulates sunlight/window, casts shadow */}
            <ViroDirectionalLight
                color="#ffffff"
                direction={lightDirection}
                castsShadow={true}
                shadowMapSize={shadowMapSize}
                shadowNearZ={0.1}
                shadowFarZ={6}
                shadowOpacity={shadowOpacity}
                intensity={directionalIntensity}
                influenceBitMask={2}
            />
            <ViroARPlaneSelector>
                {/* Shadow receiving quad (invisible by default, orange if debug) */}
                <ViroQuad
                    position={[0, 0, 0]}
                    rotation={[-90, 0, 0]}
                    width={0.6}
                    height={0.6}
                    materials={["shadowReceiver"]}
                    opacity={showShadowQuad ? 0.15 : 0.08}
                    ignoreEventHandling={true}
                    lightReceivingBitMask={2}
                />
                {data.object === "chair" ? (
                    <Viro3DObject
                        source={require("../assets/models/chair.glb")}
                        position={[0, 0, 0]}
                        type="GLB"
                        dragType="FixedToWorld"
                        onDrag={() => {}}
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
                        lightReceivingBitMask={2}
                        shadowCastingBitMask={2}
                    />
                ) : (
                    <Viro3DObject
                        source={require("../assets/models/bed.glb")}
                        position={[0, 0, 0]}
                        scale={[1, 1, 1]}
                        type="GLB"
                        dragType="FixedToWorld"
                        onDrag={() => {}}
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
                                console.log('Bed clicked!!');
                            }
                        }}
                        lightReceivingBitMask={2}
                        shadowCastingBitMask={2}
                    />
                )}
            </ViroARPlaneSelector>
        </ViroARScene>
    );
}

export default () => {
    const [object, setObject] = useState("chair");
    const [rotation, setRotation] = useState([0, 0, 0]);
    // --- Lighting & Shadow Tuning State ---
    const [ambientIntensity, setAmbientIntensity] = useState(300);
    const [directionalIntensity, setDirectionalIntensity] = useState(900);
    const [shadowOpacity, setShadowOpacity] = useState(0.5);
    const [shadowMapSize, setShadowMapSize] = useState(2048);
    const [showShadowQuad, setShowShadowQuad] = useState(false); // Debug toggle
    // Directional light angle: [x, y, z] (default [0, -1, 0] is straight down)
    const [lightDirection, setLightDirection] = useState([0, -0.7, -0.7]);
    const { isDark } = useTheme();

    // Rotate handlers
    const handleRotate = (direction: 'left' | 'right') => {
        setRotation(prev => {
            const delta = direction === 'left' ? -15 : 15;
            // Only rotate Y axis
            return [prev[0], (prev[1] + delta) % 360, prev[2]];
        });
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? Colors.dark.background : Colors.light.background }}>
            {/* Top bar with back button and branding */}
            <View style={[styles.topBar, { backgroundColor: isDark ? Colors.dark.background : Colors.light.background, borderBottomColor: isDark ? Colors.dark.border : Colors.light.border }]}> 
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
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
                        ambientIntensity,
                        directionalIntensity,
                        shadowOpacity,
                        shadowMapSize,
                        lightDirection,
                        showShadowQuad
                    }}
                    style={{ flex: 1 }}
                />
                {/* Context label */}
                <View style={styles.contextLabelContainer}>
                    <Text style={[styles.contextLabel, { color: isDark ? Colors.dark.text : Colors.light.text }]}>AR Furniture Controls</Text>
                </View>
                <View style={[styles.controlPanel, { backgroundColor: isDark ? Colors.dark.card + 'F2' : Colors.light.card + 'F2', borderColor: isDark ? Colors.dark.border : Colors.light.border }]}> 
                    {/* Chair/Bed toggle */}
                    <TouchableOpacity
                        style={[styles.iconButton, object === "chair" && styles.activeButton]}
                        onPress={() => setObject("chair")}
                        accessibilityLabel="Display Chair"
                    >
                        <Armchair size={24} color={object === "chair" ? '#fff' : (isDark ? Colors.dark.text : Colors.light.text)} />
                        <Text style={[styles.iconButtonLabel, { color: object === "chair" ? '#fff' : (isDark ? Colors.dark.text : Colors.light.text) }]}>Chair</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.iconButton, object === "bed" && styles.activeButton]}
                        onPress={() => setObject("bed")}
                        accessibilityLabel="Display Bed"
                    >
                        <BedDouble size={24} color={object === "bed" ? '#fff' : (isDark ? Colors.dark.text : Colors.light.text)} />
                        <Text style={[styles.iconButtonLabel, { color: object === "bed" ? '#fff' : (isDark ? Colors.dark.text : Colors.light.text) }]}>Bed</Text>
                    </TouchableOpacity>
                    {/* Rotate left */}
                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={() => handleRotate('left')}
                        accessibilityLabel="Rotate Left"
                    >
                        <RotateCcw size={24} color={isDark ? Colors.primary : Colors.primaryDark} />
                        <Text style={[styles.iconButtonLabel, { color: isDark ? Colors.primary : Colors.primaryDark }]}>Rotate</Text>
                    </TouchableOpacity>
                    {/* Rotate right */}
                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={() => handleRotate('right')}
                        accessibilityLabel="Rotate Right"
                    >
                        <RotateCw size={24} color={isDark ? Colors.primary : Colors.primaryDark} />
                        <Text style={[styles.iconButtonLabel, { color: isDark ? Colors.primary : Colors.primaryDark }]}>Rotate</Text>
                    </TouchableOpacity>
                    {/* Debug: Toggle shadow quad visibility */}
                    <TouchableOpacity
                        style={[styles.iconButton, showShadowQuad && styles.activeButton]}
                        onPress={() => setShowShadowQuad((v) => !v)}
                        accessibilityLabel="Toggle Shadow Quad"
                    >
                        <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: showShadowQuad ? '#FF9500' : (isDark ? Colors.dark.text : Colors.light.text), alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ color: showShadowQuad ? '#fff' : (isDark ? Colors.dark.background : Colors.light.background), fontWeight: 'bold', fontSize: 16 }}>S</Text>
                        </View>
                        <Text style={[styles.iconButtonLabel, { color: showShadowQuad ? '#fff' : (isDark ? Colors.dark.text : Colors.light.text) }]}>Shadow</Text>
                    </TouchableOpacity>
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
        paddingHorizontal: 10,
        borderRadius: 12,
        marginHorizontal: 4,
        backgroundColor: 'transparent',
        minWidth: 56,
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
});
