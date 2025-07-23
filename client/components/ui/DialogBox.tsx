import React from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Modal,
    Pressable,
    Platform,
} from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { X } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import Button from "./Button";

export interface DialogAction {
    label: string;
    onPress: () => void;
    variant?: "primary" | "secondary" | "outline";
    loading?: boolean;
    disabled?: boolean;
}

interface DialogBoxProps {
    visible: boolean;
    title?: string;
    description?: string | React.ReactNode;
    children?: React.ReactNode;
    onClose: () => void;
    actions?: DialogAction[];
    dismissOnBackdropPress?: boolean;
}

const DialogBox: React.FC<DialogBoxProps> = ({
    visible,
    title,
    description,
    children,
    onClose,
    actions = [],
    dismissOnBackdropPress = true,
}) => {
    const { isDark } = useTheme();
    const theme = isDark ? Colors.dark : Colors.light;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={onClose}
        >
            <Pressable
                style={styles.overlay}
                onPress={dismissOnBackdropPress ? onClose : undefined}
                accessibilityRole="button"
                accessibilityLabel="Close dialog"
            >
                <Animated.View
                    entering={FadeIn.duration(180)}
                    exiting={FadeOut.duration(120)}
                    style={[
                        styles.dialog,
                        {
                            backgroundColor: theme.card,
                            shadowColor: isDark ? Colors.common.black : Colors.common.black,
                        },
                    ]}
                >
                    {/* Close button */}
                    <TouchableOpacity
                        style={styles.closeBtn}
                        onPress={onClose}
                        accessibilityRole="button"
                        accessibilityLabel="Close dialog"
                    >
                        <X size={22} color={theme.text} />
                    </TouchableOpacity>

                    {/* Title */}
                    {title && (
                        <Text
                            style={[
                                styles.title,
                                { color: theme.text },
                            ]}
                            numberOfLines={2}
                        >
                            {title}
                        </Text>
                    )}

                    {/* Description */}
                    {description && (
                        <Text
                            style={[
                                styles.description,
                                { color: theme.secondaryText },
                            ]}
                        >
                            {description}
                        </Text>
                    )}

                    {/* Custom content */}
                    {children && <View style={styles.content}>{children}</View>}

                    {/* Actions */}
                    {actions.length > 0 && (
                        <View style={styles.actionsRow}>
                            {actions.map((action, idx) => (
                                <Button
                                    key={action.label + idx}
                                    title={action.label}
                                    onPress={action.onPress}
                                    variant={action.variant || (idx === 0 ? "primary" : "secondary")}
                                    loading={action.loading}
                                    disabled={action.disabled}
                                    className={idx > 0 ? "ml-2" : ""}
                                />
                            ))}
                        </View>
                    )}
                </Animated.View>
            </Pressable>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.35)",
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },
    dialog: {
        minWidth: 280,
        maxWidth: 400,
        width: "100%",
        borderRadius: 18,
        padding: 24,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.18,
        shadowRadius: 16,
        elevation: 8,
        position: "relative",
    },
    closeBtn: {
        position: "absolute",
        top: 14,
        right: 14,
        zIndex: 2,
        padding: 4,
    },
    title: {
        fontSize: 20,
        fontWeight: "700",
        marginBottom: 8,
        textAlign: "center",
    },
    description: {
        fontSize: 15,
        marginBottom: 12,
        textAlign: "center",
    },
    content: {
        marginBottom: 12,
    },
    actionsRow: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
        marginTop: 8,
    },
});

export default DialogBox; 