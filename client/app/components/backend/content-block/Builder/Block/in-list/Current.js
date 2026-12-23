import { PureComponent } from "react";
import PropTypes from "prop-types";
import Identity from "../parts/Identity";
import Edit from "../parts/Edit";
import Drag from "../parts/Drag";
import Delete from "../parts/Delete";
import VisibilityToggle from "../parts/VisibilityToggle";
import Authorize from "components/hoc/Authorize";

export default class ProjectContentBlockInListCurrent extends PureComponent {
  static displayName = "Project.Content.Block.InList.Current";

  static propTypes = {
    entity: PropTypes.object.isRequired,
    entityCallbacks: PropTypes.object.isRequired,
    typeComponent: PropTypes.oneOfType([PropTypes.string, PropTypes.func]),
    dragHandleRef: PropTypes.func,
    index: PropTypes.number,
    entityCount: PropTypes.number,
    announce: PropTypes.func
  };

  get entity() {
    return this.props.entity;
  }

  get configurable() {
    return this.entity.attributes.configurable || false;
  }

  get orderable() {
    return this.entity.attributes.orderable || false;
  }

  get hideable() {
    return this.entity.attributes.hideable || false;
  }

  get renderable() {
    return this.entity.attributes.renderable || false;
  }

  get visible() {
    return this.entity.attributes.visible || true;
  }

  render() {
    const TypeComponent = this.props.typeComponent;
    const baseClass = "backend-content-block";

    return (
      <TypeComponent>
        {block => (
          <div className={`${baseClass}__inner`}>
            <Identity
              icon={block.icon}
              title={block.title}
              requiresAttention={!this.renderable}
              size={"large"}
              entity={this.entity}
            />
            <div className={`${baseClass}__button-list`}>
              <Authorize entity={this.entity} ability="delete">
                <Delete
                  baseClass={baseClass}
                  clickHandler={this.props.entityCallbacks.deleteBlock}
                  blockTitle={block.title}
                  adminTitle={this.entity.attributes.adminTitle}
                />
              </Authorize>
              <Authorize entity={this.entity} ability="update">
                <VisibilityToggle
                  visible={this.hideable}
                  entity={this.entity}
                  entityCallbacks={this.props.entityCallbacks}
                  blockTitle={block.title}
                />
                <Edit
                  visible={this.configurable}
                  baseClass={baseClass}
                  clickHandler={this.props.entityCallbacks.editBlock}
                  blockTitle={block.title}
                  adminTitle={this.entity.attributes.adminTitle}
                />
                <Drag
                  visible={this.orderable}
                  baseClass={baseClass}
                  dragHandleRef={this.props.dragHandleRef}
                  entityCallbacks={this.props.entityCallbacks}
                  blockTitle={block.title}
                  adminTitle={this.entity.attributes.adminTitle}
                  entityId={this.entity.id}
                  index={this.props.index}
                  entityCount={this.props.entityCount}
                  announce={this.props.announce}
                />
              </Authorize>
            </div>
          </div>
        )}
      </TypeComponent>
    );
  }
}
