import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "@/context/ThemeContext";
import Colors from "@/constants/Colors";
import DialogBox, { DialogAction } from "./DialogBox";
import { CheckCircle, AlertTriangle, XCircle } from "lucide-react-native";

export type ConfirmDialogType = "default" | "danger" | "success";

interface ConfirmDialogProps {
    visible: boolean;
    title?: string;
    description?: string | React.ReactNode;
    iconType?: ConfirmDialogType;
    icon?: React.ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void;
    onCancel: () => void;
    loading?: boolean;
    disableCancel?: boolean;
    dismissOnBackdropPress?: boolean;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    visible,
    title = "Are you sure?",
    description,
    iconType = "default",
    icon,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    onConfirm,
    onCancel,
    loading = false,
    disableCancel = false,
    dismissOnBackdropPress = true,
}) => {
    const { isDark } = useTheme();
    const theme = isDark ? Colors.dark : Colors.light;
    const common = Colors.common;

    // Choose icon based on type if not provided
    const renderIcon = () => {
        if (icon) return icon;
        switch (iconType) {
            case "danger":
                return <XCircle size={44} color={common.error} style={styles.icon} />;
            case "success":
                return <CheckCircle size={44} color={common.success} style={styles.icon} />;
            case "default":
            default:
                return <AlertTriangle size={44} color={Colors.primary} style={styles.icon} />;
        }
    };

    const actions: DialogAction[] = [
        {
            label: confirmLabel,
            onPress: onConfirm,
            variant: "primary",
            loading,
            disabled: loading,
        },
        {
            label: cancelLabel,
            onPress: onCancel,
            variant: "secondary",
            disabled: loading || disableCancel,
        },
    ];

    return (
        <DialogBox
            visible={visible}
            title={title}
            description={description}
            onClose={onCancel}
            actions={actions}
            dismissOnBackdropPress={dismissOnBackdropPress}
        >
            <View style={styles.iconContainer}>{renderIcon()}</View>
        </DialogBox>
    );
};

const styles = StyleSheet.create({
    iconContainer: {
        alignItems: "center",
        marginBottom: 8,
    },
    icon: {
        marginBottom: 4,
    },
});

export default ConfirmDialog; 